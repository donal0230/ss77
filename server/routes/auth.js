const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// JWT 토큰 생성
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// 회원가입
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').trim().isLength({ min: 2 }),
  body('phone').isMobilePhone('ko-KR')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '입력 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { email, password, name, phone, referralCode } = req.body;

    // 이메일 중복 확인
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: '이미 사용 중인 이메일입니다.' });
    }

    // 추천인 코드 확인
    let referredBy = null;
    if (referralCode) {
      const referrer = await User.findOne({ distributorCode: referralCode });
      if (referrer) {
        referredBy = referrer._id;
      }
    }

    // 사용자 생성
    const user = new User({
      email,
      password,
      name,
      phone,
      referredBy
    });

    await user.save();

    // 총판인 경우 코드 생성
    if (user.role === 'distributor') {
      user.distributorCode = user.generateDistributorCode();
      await user.save();
    }

    // 추천인 통계 업데이트
    if (referredBy) {
      await User.findByIdAndUpdate(referredBy, {
        $inc: { 'stats.referralCount': 1 }
      });
    }

    const token = generateToken(user._id);

    res.status(201).json({
      message: '회원가입이 완료되었습니다.',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        distributorCode: user.distributorCode
      }
    });

  } catch (error) {
    console.error('회원가입 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 로그인
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '이메일과 비밀번호를 입력해주세요.',
        errors: errors.array() 
      });
    }

    const { email, password } = req.body;

    // 사용자 찾기
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: '이메일 또는 비밀번호가 올바르지 않습니다.' });
    }

    // 계정 활성화 확인
    if (!user.isActive) {
      return res.status(401).json({ message: '비활성화된 계정입니다.' });
    }

    // 비밀번호 확인
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: '이메일 또는 비밀번호가 올바르지 않습니다.' });
    }

    const token = generateToken(user._id);

    res.json({
      message: '로그인 성공',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        distributorCode: user.distributorCode,
        profile: user.profile
      }
    });

  } catch (error) {
    console.error('로그인 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 현재 사용자 정보 조회
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }

    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        distributorCode: user.distributorCode,
        profile: user.profile,
        stats: user.stats,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('사용자 정보 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 비밀번호 변경
router.put('/change-password', [
  auth,
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '입력 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    // 현재 비밀번호 확인
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ message: '현재 비밀번호가 올바르지 않습니다.' });
    }

    // 새 비밀번호 설정
    user.password = newPassword;
    await user.save();

    res.json({ message: '비밀번호가 변경되었습니다.' });

  } catch (error) {
    console.error('비밀번호 변경 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 총판 등록
router.post('/become-distributor', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (user.role === 'distributor') {
      return res.status(400).json({ message: '이미 총판으로 등록되어 있습니다.' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: '관리자는 총판으로 등록할 수 없습니다.' });
    }

    // 총판으로 변경
    user.role = 'distributor';
    user.distributorCode = user.generateDistributorCode();
    await user.save();

    res.json({
      message: '총판 등록이 완료되었습니다.',
      distributorCode: user.distributorCode
    });

  } catch (error) {
    console.error('총판 등록 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 토큰 검증
router.get('/verify-token', auth, (req, res) => {
  res.json({ valid: true, user: req.user });
});

module.exports = router;



