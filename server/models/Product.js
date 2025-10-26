const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['giftcard', 'computer', 'interior', 'electronics', 'fashion', 'beauty', 'sports', 'books', 'other'],
    required: true
  },
  subcategory: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  originalPrice: {
    type: Number,
    min: 0
  },
  discount: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  // 상품 이미지
  images: [{
    url: String,
    alt: String,
    isMain: {
      type: Boolean,
      default: false
    }
  }],
  // 재고 관리
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  sku: {
    type: String,
    unique: true,
    sparse: true
  },
  // 상품 상태
  status: {
    type: String,
    enum: ['active', 'inactive', 'out_of_stock', 'discontinued'],
    default: 'active'
  },
  // 상품 옵션 (색상, 사이즈 등)
  options: [{
    name: String,
    values: [String],
    required: Boolean
  }],
  // 상품 속성
  attributes: {
    brand: String,
    model: String,
    color: String,
    size: String,
    weight: Number,
    dimensions: {
      length: Number,
      width: Number,
      height: Number
    },
    material: String,
    warranty: String
  },
  // 배송 정보
  shipping: {
    freeShipping: {
      type: Boolean,
      default: false
    },
    shippingCost: {
      type: Number,
      default: 0
    },
    estimatedDays: {
      type: Number,
      default: 3
    }
  },
  // 판매자 정보
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // 상품 통계
  stats: {
    views: {
      type: Number,
      default: 0
    },
    sales: {
      type: Number,
      default: 0
    },
    rating: {
      average: {
        type: Number,
        default: 0
      },
      count: {
        type: Number,
        default: 0
      }
    }
  },
  // SEO
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  // 상품 태그
  tags: [String],
  // 특별 상품 여부
  isFeatured: {
    type: Boolean,
    default: false
  },
  isNew: {
    type: Boolean,
    default: true
  },
  isOnSale: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// 인덱스 설정
productSchema.index({ title: 'text', description: 'text' });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ price: 1 });
productSchema.index({ 'stats.rating.average': -1 });
productSchema.index({ createdAt: -1 });

// 가상 필드: 할인된 가격
productSchema.virtual('discountedPrice').get(function() {
  if (this.discount > 0) {
    return this.price * (1 - this.discount / 100);
  }
  return this.price;
});

// 재고 감소
productSchema.methods.decreaseStock = function(quantity) {
  if (this.stock < quantity) {
    throw new Error('재고가 부족합니다.');
  }
  this.stock -= quantity;
  return this.save();
};

// 재고 증가
productSchema.methods.increaseStock = function(quantity) {
  this.stock += quantity;
  return this.save();
};

module.exports = mongoose.model('Product', productSchema);


