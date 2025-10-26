const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Commission = require('../models/Commission');
const Order = require('../models/Order');
const User = require('../models/User');
const { auth, distributorOnly, adminOnly } = require('../middleware/auth');

const router = express.Router();

// 총판 수수료 목록 조회
router.get('/', [
  auth,
  distributorOnly,
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['pending', 'approved', 'paid', 'cancelled']),
  query('year').optional().isInt({ min: 2020, max: 2030 }),
  query('month').optional().isInt({ min: 1, max: 12 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '조회 조건을 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { page = 1, limit = 20, status, year, month } = req.query;

    // 필터 조건 구성
    const filter = { distributor: req.user.id };
    if (status) filter.status = status;
    
    // 년월 필터
    if (year && month) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      filter.createdAt = { $gte: startDate, $lte: endDate };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [commissions, total] = await Promise.all([
      Commission.find(filter)
        .populate('order', 'orderNumber pricing.total createdAt')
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

// 총판 수수료 상세 조회
router.get('/:id', auth, async (req, res) => {
  try {
    const commission = await Commission.findById(req.params.id)
      .populate('order', 'orderNumber items pricing user')
      .populate('distributor', 'name distributorCode')
      .populate('approvedBy', 'name');

    if (!commission) {
      return res.status(404).json({ message: '수수료 내역을 찾을 수 없습니다.' });
    }

    // 권한 확인
    if (commission.distributor._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: '수수료 내역을 조회할 권한이 없습니다.' });
    }

    res.json({ commission });

  } catch (error) {
    console.error('수수료 상세 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 월별 수수료 통계
router.get('/stats/monthly', [
  auth,
  distributorOnly,
  query('year').optional().isInt({ min: 2020, max: 2030 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '조회 조건을 확인해주세요.',
        errors: errors.array() 
      });
    }

    const year = parseInt(req.query.year) || new Date().getFullYear();
    const distributorId = req.user.id;

    // 월별 수수료 집계
    const monthlyStats = [];
    for (let month = 1; month <= 12; month++) {
      const stats = await Commission.getMonthlyCommission(distributorId, year, month);
      monthlyStats.push({
        month,
        year,
        ...stats
      });
    }

    // 전체 통계
    const totalStats = await Commission.aggregate([
      {
        $match: {
          distributor: require('mongoose').Types.ObjectId(distributorId),
          createdAt: {
            $gte: new Date(year, 0, 1),
            $lte: new Date(year, 11, 31, 23, 59, 59)
          },
          status: { $in: ['approved', 'paid'] }
        }
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalOrders: { $sum: 1 },
          averageCommission: { $avg: '$amount' }
        }
      }
    ]);

    res.json({
      year,
      monthlyStats,
      totalStats: totalStats[0] || { totalAmount: 0, totalOrders: 0, averageCommission: 0 }
    });

  } catch (error) {
    console.error('월별 수수료 통계 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 정산 대기 중인 수수료 조회
router.get('/pending/list', auth, distributorOnly, async (req, res) => {
  try {
    const pendingCommissions = await Commission.getPendingCommissions(req.user.id);
    
    res.json({ pendingCommissions });

  } catch (error) {
    console.error('정산 대기 수수료 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 정산 요청 (총판)
router.post('/request-settlement', [
  auth,
  distributorOnly,
  body('commissionIds').isArray({ min: 1 }),
  body('bankInfo.bankName').trim().isLength({ min: 2 }),
  body('bankInfo.accountNumber').trim().isLength({ min: 10 }),
  body('bankInfo.accountHolder').trim().isLength({ min: 2 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '정산 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { commissionIds, bankInfo } = req.body;

    // 수수료 내역 확인
    const commissions = await Commission.find({
      _id: { $in: commissionIds },
      distributor: req.user.id,
      status: 'pending'
    });

    if (commissions.length !== commissionIds.length) {
      return res.status(400).json({ 
        message: '정산 요청할 수 없는 수수료가 포함되어 있습니다.' 
      });
    }

    // 정산 정보 업데이트
    await Commission.updateMany(
      { _id: { $in: commissionIds } },
      {
        $set: {
          'settlement.bankInfo': bankInfo,
          'settlement.dueDate': new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7일 후
        }
      }
    );

    res.json({ 
      message: '정산 요청이 완료되었습니다.',
      requestedCount: commissions.length
    });

  } catch (error) {
    console.error('정산 요청 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 수수료 승인 (관리자)
router.put('/:id/approve', [
  auth,
  adminOnly,
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '승인 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { notes } = req.body;

    const commission = await Commission.findById(req.params.id);
    if (!commission) {
      return res.status(404).json({ message: '수수료 내역을 찾을 수 없습니다.' });
    }

    if (commission.status !== 'pending') {
      return res.status(400).json({ 
        message: '승인할 수 없는 수수료 상태입니다.' 
      });
    }

    await commission.approve(req.user.id);
    if (notes) {
      commission.notes = notes;
      await commission.save();
    }

    res.json({ 
      message: '수수료가 승인되었습니다.',
      commission
    });

  } catch (error) {
    console.error('수수료 승인 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 수수료 지급 완료 (관리자)
router.put('/:id/pay', [
  auth,
  adminOnly,
  body('paymentMethod').isIn(['bank_transfer', 'virtual_account']),
  body('bankInfo.bankName').trim().isLength({ min: 2 }),
  body('bankInfo.accountNumber').trim().isLength({ min: 10 }),
  body('bankInfo.accountHolder').trim().isLength({ min: 2 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '지급 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { paymentMethod, bankInfo } = req.body;

    const commission = await Commission.findById(req.params.id);
    if (!commission) {
      return res.status(404).json({ message: '수수료 내역을 찾을 수 없습니다.' });
    }

    if (commission.status !== 'approved') {
      return res.status(400).json({ 
        message: '지급할 수 없는 수수료 상태입니다.' 
      });
    }

    await commission.markAsPaid({ method: paymentMethod, bankInfo });

    res.json({ 
      message: '수수료 지급이 완료되었습니다.',
      commission
    });

  } catch (error) {
    console.error('수수료 지급 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 수수료 취소 (관리자)
router.put('/:id/cancel', [
  auth,
  adminOnly,
  body('reason').trim().isLength({ min: 5 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '취소 사유를 입력해주세요.',
        errors: errors.array() 
      });
    }

    const { reason } = req.body;

    const commission = await Commission.findById(req.params.id);
    if (!commission) {
      return res.status(404).json({ message: '수수료 내역을 찾을 수 없습니다.' });
    }

    if (commission.status === 'paid') {
      return res.status(400).json({ 
        message: '이미 지급된 수수료는 취소할 수 없습니다.' 
      });
    }

    commission.status = 'cancelled';
    commission.notes = reason;
    await commission.save();

    res.json({ 
      message: '수수료가 취소되었습니다.',
      commission
    });

  } catch (error) {
    console.error('수수료 취소 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 전체 수수료 통계 (관리자)
router.get('/admin/stats/overview', auth, adminOnly, async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const stats = await Commission.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(year, 0, 1),
            $lte: new Date(year, 11, 31, 23, 59, 59)
          }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    const distributorStats = await Commission.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(year, 0, 1),
            $lte: new Date(year, 11, 31, 23, 59, 59)
          }
        }
      },
      {
        $group: {
          _id: '$distributor',
          totalAmount: { $sum: '$amount' },
          totalOrders: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'distributor'
        }
      },
      {
        $unwind: '$distributor'
      },
      {
        $project: {
          distributorName: '$distributor.name',
          distributorCode: '$distributor.distributorCode',
          totalAmount: 1,
          totalOrders: 1
        }
      },
      { $sort: { totalAmount: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      year,
      statusBreakdown: stats,
      topDistributors: distributorStats
    });

  } catch (error) {
    console.error('수수료 통계 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;



