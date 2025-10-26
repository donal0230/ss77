const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // 주문 상품
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true
    },
    totalPrice: {
      type: Number,
      required: true
    }
  }],
  // 주문 상태
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'pending'
  },
  // 결제 정보
  payment: {
    method: {
      type: String,
      enum: ['card', 'micro'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    transactionId: String,
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'KRW'
    },
    paidAt: Date
  },
  // 배송 정보
  shipping: {
    address: {
      recipient: {
        type: String,
        required: true
      },
      phone: {
        type: String,
        required: true
      },
      address: {
        type: String,
        required: true
      },
      detailAddress: String,
      zipCode: {
        type: String,
        required: true
      }
    },
    method: {
      type: String,
      enum: ['standard', 'express', 'pickup'],
      default: 'standard'
    },
    cost: {
      type: Number,
      default: 0
    },
    trackingNumber: String,
    estimatedDelivery: Date,
    deliveredAt: Date
  },
  // 가격 정보
  pricing: {
    subtotal: {
      type: Number,
      required: true
    },
    shippingCost: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    }
  },
  // 총판 수수료 정보
  commission: {
    distributor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rate: {
      type: Number,
      default: 0.05
    },
    amount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'cancelled'],
      default: 'pending'
    },
    paidAt: Date
  },
  // 주문 메모
  notes: {
    customer: String,
    admin: String
  },
  // 상태 변경 이력
  statusHistory: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String
  }]
}, {
  timestamps: true
});

// 주문번호 생성
orderSchema.statics.generateOrderNumber = function() {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `HM${timestamp.slice(-6)}${random}`;
};

// 총 금액 계산
orderSchema.methods.calculateTotal = function() {
  const subtotal = this.items.reduce((sum, item) => sum + item.totalPrice, 0);
  const total = subtotal + this.pricing.shippingCost - this.pricing.discount + this.pricing.tax;
  
  this.pricing.subtotal = subtotal;
  this.pricing.total = total;
  
  return total;
};

// 수수료 계산
orderSchema.methods.calculateCommission = function() {
  if (this.commission.distributor && this.commission.rate > 0) {
    this.commission.amount = this.pricing.total * this.commission.rate;
  }
  return this.commission.amount;
};

// 상태 업데이트
orderSchema.methods.updateStatus = function(newStatus, note = '') {
  this.status = newStatus;
  this.statusHistory.push({
    status: newStatus,
    note: note
  });
  return this.save();
};

// 인덱스 설정
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'payment.status': 1 });
orderSchema.index({ 'commission.distributor': 1 });

module.exports = mongoose.model('Order', orderSchema);


