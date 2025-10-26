const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth, userOnly } = require('../middleware/auth');

const router = express.Router();

// 프로필 조회
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }

    res.json({ user });

  } catch (error) {
    console.error('프로필 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 프로필 수정
router.put('/profile', [
  auth,
  body('name').optional().trim().isLength({ min: 2 }),
  body('phone').optional().isMobilePhone('ko-KR'),
  body('profile.address.street').optional().trim(),
  body('profile.address.city').optional().trim(),
  body('profile.address.zipCode').optional().isPostalCode('KR'),
  body('profile.birthDate').optional().isISO8601(),
  body('profile.gender').optional().isIn(['male', 'female', 'other'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '입력 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const allowedFields = ['name', 'phone', 'profile'];
    const updateData = {};
    
    // 허용된 필드만 업데이트
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      message: '프로필이 수정되었습니다.',
      user
    });

  } catch (error) {
    console.error('프로필 수정 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 프로필 이미지 업로드
router.post('/profile/avatar', [
  auth,
  // multer 미들웨어는 별도로 구현 필요
], async (req, res) => {
  try {
    // 파일 업로드 로직 구현 필요
    res.json({ message: '프로필 이미지 업로드 기능은 구현 예정입니다.' });

  } catch (error) {
    console.error('프로필 이미지 업로드 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 결제 수단 추가
router.post('/payment-methods', [
  auth,
  body('type').isIn(['card', 'micro']),
  body('provider').trim().isLength({ min: 2 }),
  body('lastFour').isLength(4),
  body('isDefault').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '결제 수단 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { type, provider, lastFour, isDefault } = req.body;

    const user = await User.findById(req.user.id);
    
    // 기본 결제 수단 설정 시 기존 기본 수단 해제
    if (isDefault) {
      user.paymentMethods.forEach(method => {
        method.isDefault = false;
      });
    }

    // 새 결제 수단 추가
    const newPaymentMethod = {
      type,
      provider,
      lastFour,
      isDefault: isDefault || false
    };

    user.paymentMethods.push(newPaymentMethod);
    await user.save();

    res.json({
      message: '결제 수단이 추가되었습니다.',
      paymentMethods: user.paymentMethods
    });

  } catch (error) {
    console.error('결제 수단 추가 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 결제 수단 목록 조회
router.get('/payment-methods', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ paymentMethods: user.paymentMethods });

  } catch (error) {
    console.error('결제 수단 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 결제 수단 삭제
router.delete('/payment-methods/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    const paymentMethodIndex = user.paymentMethods.findIndex(
      method => method._id.toString() === req.params.id
    );

    if (paymentMethodIndex === -1) {
      return res.status(404).json({ message: '결제 수단을 찾을 수 없습니다.' });
    }

    user.paymentMethods.splice(paymentMethodIndex, 1);
    await user.save();

    res.json({
      message: '결제 수단이 삭제되었습니다.',
      paymentMethods: user.paymentMethods
    });

  } catch (error) {
    console.error('결제 수단 삭제 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 추천인 목록 조회 (총판)
router.get('/referrals', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (user.role !== 'distributor' && user.role !== 'admin') {
      return res.status(403).json({ message: '총판만 추천인 목록을 조회할 수 있습니다.' });
    }

    const referrals = await User.find({ referredBy: user._id })
      .select('name email phone createdAt stats')
      .sort({ createdAt: -1 });

    res.json({ referrals });

  } catch (error) {
    console.error('추천인 목록 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 추천인 통계 (총판)
router.get('/referrals/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (user.role !== 'distributor' && user.role !== 'admin') {
      return res.status(403).json({ message: '총판만 추천인 통계를 조회할 수 있습니다.' });
    }

    const stats = await User.aggregate([
      { $match: { referredBy: user._id } },
      {
        $group: {
          _id: null,
          totalReferrals: { $sum: 1 },
          totalOrders: { $sum: '$stats.totalOrders' },
          totalSpent: { $sum: '$stats.totalSpent' }
        }
      }
    ]);

    const monthlyReferrals = await User.aggregate([
      { $match: { referredBy: user._id } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      overview: stats[0] || { totalReferrals: 0, totalOrders: 0, totalSpent: 0 },
      monthlyBreakdown: monthlyReferrals
    });

  } catch (error) {
    console.error('추천인 통계 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 계정 비활성화
router.put('/deactivate', [
  auth,
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const { reason } = req.body;

    const user = await User.findById(req.user.id);
    user.isActive = false;
    if (reason) {
      user.notes = reason;
    }
    await user.save();

    res.json({ message: '계정이 비활성화되었습니다.' });

  } catch (error) {
    console.error('계정 비활성화 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 사용자 통계
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    res.json({
      stats: user.stats,
      role: user.role,
      distributorCode: user.distributorCode,
      isVerified: user.isVerified,
      memberSince: user.createdAt
    });

  } catch (error) {
    console.error('사용자 통계 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;



