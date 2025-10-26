const express = require('express');
const { body, validationResult, query } = require('express-validator');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Commission = require('../models/Commission');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// 모든 라우트에 관리자 권한 적용
router.use(adminOnly);

// 대시보드 통계
router.get('/dashboard', async (req, res) => {
  try {
    const [
      userStats,
      productStats,
      orderStats,
      commissionStats
    ] = await Promise.all([
      // 사용자 통계
      User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 }
          }
        }
      ]),
      
      // 상품 통계
      Product.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      
      // 주문 통계
      Order.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$pricing.total' }
          }
        }
      ]),
      
      // 수수료 통계
      Commission.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' }
          }
        }
      ])
    ]);

    // 최근 활동
    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email role createdAt')
      .lean();

    res.json({
      userStats,
      productStats,
      orderStats,
      commissionStats,
      recentOrders,
      recentUsers
    });

  } catch (error) {
    console.error('대시보드 통계 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 사용자 관리
router.get('/users', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('role').optional().isIn(['user', 'distributor', 'admin']),
  query('status').optional().isIn(['active', 'inactive'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '조회 조건을 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { page = 1, limit = 20, role, status, search } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (status) filter.isActive = status === 'active';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      User.countDocuments(filter)
    ]);

    res.json({
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalUsers: total
      }
    });

  } catch (error) {
    console.error('사용자 목록 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 사용자 상세 조회
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('referredBy', 'name distributorCode');

    if (!user) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }

    // 사용자 통계 추가
    const userStats = {
      totalOrders: await Order.countDocuments({ user: user._id }),
      totalSpent: await Order.aggregate([
        { $match: { user: user._id } },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } }
      ]).then(result => result[0]?.total || 0),
      totalCommissions: await Commission.aggregate([
        { $match: { distributor: user._id } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]).then(result => result[0]?.total || 0)
    };

    res.json({ user, stats: userStats });

  } catch (error) {
    console.error('사용자 상세 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 사용자 상태 변경
router.put('/users/:id/status', [
  body('isActive').isBoolean(),
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '상태 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { isActive, reason } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }

    user.isActive = isActive;
    if (reason) {
      user.notes = reason;
    }
    await user.save();

    res.json({
      message: `사용자가 ${isActive ? '활성화' : '비활성화'}되었습니다.`,
      user
    });

  } catch (error) {
    console.error('사용자 상태 변경 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 사용자 역할 변경
router.put('/users/:id/role', [
  body('role').isIn(['user', 'distributor', 'admin']),
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '역할 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { role, reason } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }

    const oldRole = user.role;
    user.role = role;

    // 총판으로 변경 시 코드 생성
    if (role === 'distributor' && !user.distributorCode) {
      user.distributorCode = user.generateDistributorCode();
    }

    if (reason) {
      user.notes = reason;
    }

    await user.save();

    res.json({
      message: `사용자 역할이 ${oldRole}에서 ${role}로 변경되었습니다.`,
      user
    });

  } catch (error) {
    console.error('사용자 역할 변경 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 상품 관리
router.get('/products', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['active', 'inactive', 'out_of_stock', 'discontinued']),
  query('category').optional()
], async (req, res) => {
  try {
    const { page = 1, limit = 20, status, category, search } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('seller', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments(filter)
    ]);

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalProducts: total
      }
    });

  } catch (error) {
    console.error('상품 목록 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 상품 상태 변경
router.put('/products/:id/status', [
  body('status').isIn(['active', 'inactive', 'out_of_stock', 'discontinued']),
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '상태 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { status, reason } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }

    product.status = status;
    if (reason) {
      product.notes = reason;
    }
    await product.save();

    res.json({
      message: '상품 상태가 변경되었습니다.',
      product
    });

  } catch (error) {
    console.error('상품 상태 변경 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 주문 관리
router.get('/orders', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'])
], async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email phone')
        .populate('items.product', 'title')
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

// 수수료 관리
router.get('/commissions', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['pending', 'approved', 'paid', 'cancelled'])
], async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [commissions, total] = await Promise.all([
      Commission.find(filter)
        .populate('distributor', 'name distributorCode email')
        .populate('order', 'orderNumber pricing.total')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Commission.countDocuments(filter)
    ]);

    res.json({
      commissions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalCommissions: total
      }
    });

  } catch (error) {
    console.error('수수료 목록 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 시스템 설정
router.get('/settings', async (req, res) => {
  try {
    const settings = {
      commissionRate: parseFloat(process.env.COMMISSION_RATE) || 0.05,
      maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880,
      jwtExpire: process.env.JWT_EXPIRE || '7d',
      uploadPath: process.env.UPLOAD_PATH || './uploads'
    };

    res.json({ settings });

  } catch (error) {
    console.error('시스템 설정 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 시스템 설정 업데이트
router.put('/settings', [
  body('commissionRate').optional().isFloat({ min: 0, max: 1 }),
  body('maxFileSize').optional().isInt({ min: 1024 }),
  body('jwtExpire').optional().isLength({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '설정 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    // 실제 환경에서는 데이터베이스에 설정을 저장해야 함
    const { commissionRate, maxFileSize, jwtExpire } = req.body;
    
    // 환경변수 업데이트 (실제로는 재시작 필요)
    if (commissionRate !== undefined) {
      process.env.COMMISSION_RATE = commissionRate.toString();
    }
    if (maxFileSize !== undefined) {
      process.env.MAX_FILE_SIZE = maxFileSize.toString();
    }
    if (jwtExpire !== undefined) {
      process.env.JWT_EXPIRE = jwtExpire;
    }

    res.json({
      message: '시스템 설정이 업데이트되었습니다.',
      settings: {
        commissionRate: parseFloat(process.env.COMMISSION_RATE),
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE),
        jwtExpire: process.env.JWT_EXPIRE
      }
    });

  } catch (error) {
    console.error('시스템 설정 업데이트 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;



