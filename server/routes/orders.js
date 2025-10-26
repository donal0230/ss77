const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { auth, userOnly } = require('../middleware/auth');

const router = express.Router();

// 주문 생성
router.post('/', [
  auth,
  userOnly,
  body('items').isArray({ min: 1 }),
  body('items.*.productId').isMongoId(),
  body('items.*.quantity').isInt({ min: 1 }),
  body('shipping.address.recipient').trim().isLength({ min: 2 }),
  body('shipping.address.phone').isMobilePhone('ko-KR'),
  body('shipping.address.address').trim().isLength({ min: 5 }),
  body('shipping.address.zipCode').isPostalCode('KR'),
  body('payment.method').isIn(['card', 'micro'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '주문 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { items, shipping, payment, notes } = req.body;

    // 상품 정보 확인 및 재고 체크
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      
      if (!product) {
        return res.status(404).json({ 
          message: `상품을 찾을 수 없습니다: ${item.productId}` 
        });
      }

      if (product.status !== 'active') {
        return res.status(400).json({ 
          message: `판매 중인 상품이 아닙니다: ${product.title}` 
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          message: `재고가 부족합니다: ${product.title}` 
        });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        totalPrice: itemTotal
      });
    }

    // 주문 생성
    const order = new Order({
      orderNumber: Order.generateOrderNumber(),
      user: req.user.id,
      items: orderItems,
      shipping,
      payment: {
        method: payment.method,
        amount: subtotal + (shipping.cost || 0)
      },
      pricing: {
        subtotal,
        shippingCost: shipping.cost || 0,
        total: subtotal + (shipping.cost || 0)
      },
      notes: notes || {}
    });

    // 총판 수수료 계산
    const user = await User.findById(req.user.id);
    if (user.referredBy) {
      const distributor = await User.findById(user.referredBy);
      if (distributor && distributor.role === 'distributor') {
        const commissionRate = parseFloat(process.env.COMMISSION_RATE) || 0.05;
        order.commission = {
          distributor: distributor._id,
          rate: commissionRate,
          amount: order.pricing.total * commissionRate
        };
      }
    }

    await order.save();

    // 재고 감소
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { 
          stock: -item.quantity,
          'stats.sales': item.quantity
        }
      });
    }

    // 사용자 통계 업데이트
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 
        'stats.totalOrders': 1,
        'stats.totalSpent': order.pricing.total
      }
    });

    res.status(201).json({
      message: '주문이 생성되었습니다.',
      order
    });

  } catch (error) {
    console.error('주문 생성 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 주문 목록 조회 (사용자별)
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const filter = { user: req.user.id };
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('items.product', 'title images price')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Order.countDocuments(filter)
    ]);

    res.json({
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalOrders: total
      }
    });

  } catch (error) {
    console.error('주문 목록 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 주문 상세 조회
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'title images price')
      .populate('user', 'name email phone')
      .populate('commission.distributor', 'name distributorCode');

    if (!order) {
      return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });
    }

    // 주문 소유자 확인
    if (order.user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: '주문을 조회할 권한이 없습니다.' });
    }

    res.json({ order });

  } catch (error) {
    console.error('주문 상세 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 주문 상태 업데이트 (관리자만)
router.put('/:id/status', [
  auth,
  body('status').isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']),
  body('note').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '상태 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { status, note, trackingNumber } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });
    }

    // 관리자 권한 확인 (실제로는 adminOnly 미들웨어 사용해야 함)
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: '주문 상태를 변경할 권한이 없습니다.' });
    }

    // 상태 업데이트
    await order.updateStatus(status, note);

    // 배송 추적번호 추가
    if (trackingNumber && status === 'shipped') {
      order.shipping.trackingNumber = trackingNumber;
      await order.save();
    }

    // 배송 완료 시 배송일 설정
    if (status === 'delivered') {
      order.shipping.deliveredAt = new Date();
      await order.save();
    }

    res.json({
      message: '주문 상태가 업데이트되었습니다.',
      order
    });

  } catch (error) {
    console.error('주문 상태 업데이트 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 주문 취소
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });
    }

    // 주문 소유자 확인
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: '주문을 취소할 권한이 없습니다.' });
    }

    // 취소 가능한 상태 확인
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ 
        message: '취소할 수 없는 주문 상태입니다.' 
      });
    }

    // 주문 취소
    await order.updateStatus('cancelled', '사용자 요청으로 취소');

    // 재고 복구
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity }
      });
    }

    res.json({ message: '주문이 취소되었습니다.' });

  } catch (error) {
    console.error('주문 취소 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 결제 완료 처리
router.post('/:id/payment', [
  auth,
  body('transactionId').notEmpty(),
  body('paymentMethod').isIn(['card', 'micro'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '결제 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { transactionId, paymentMethod } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });
    }

    // 주문 소유자 확인
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: '결제할 권한이 없습니다.' });
    }

    // 결제 상태 확인
    if (order.payment.status !== 'pending') {
      return res.status(400).json({ 
        message: '이미 처리된 결제입니다.' 
      });
    }

    // 결제 완료 처리
    order.payment.status = 'completed';
    order.payment.transactionId = transactionId;
    order.payment.paidAt = new Date();
    order.status = 'confirmed';
    
    await order.save();

    res.json({
      message: '결제가 완료되었습니다.',
      order
    });

  } catch (error) {
    console.error('결제 처리 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 주문 통계
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    const stats = await Order.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalAmount: { $sum: '$pricing.total' },
          averageOrderValue: { $avg: '$pricing.total' }
        }
      }
    ]);

    const statusStats = await Order.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      overview: stats[0] || { totalOrders: 0, totalAmount: 0, averageOrderValue: 0 },
      statusBreakdown: statusStats
    });

  } catch (error) {
    console.error('주문 통계 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;



