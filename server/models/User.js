const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['user', 'distributor', 'admin'],
    default: 'user'
  },
  // 총판 관련 필드
  distributorCode: {
    type: String,
    unique: true,
    sparse: true // null 값 허용
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // 프로필 정보
  profile: {
    avatar: String,
    address: {
      street: String,
      city: String,
      zipCode: String
    },
    birthDate: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other']
    }
  },
  // 계정 상태
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  // 결제 정보
  paymentMethods: [{
    type: {
      type: String,
      enum: ['card', 'micro']
    },
    provider: String,
    lastFour: String,
    isDefault: Boolean
  }],
  // 통계
  stats: {
    totalOrders: {
      type: Number,
      default: 0
    },
    totalSpent: {
      type: Number,
      default: 0
    },
    referralCount: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// 비밀번호 해싱
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// 비밀번호 검증
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// 총판 코드 생성
userSchema.methods.generateDistributorCode = function() {
  const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `DIST${randomCode}`;
};

// JSON 변환 시 민감한 정보 제거
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model('User', userSchema);


