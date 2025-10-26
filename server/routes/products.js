const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Product = require('../models/Product');
const { auth, userOnly } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// 파일 업로드 설정
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/products/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('이미지 파일만 업로드 가능합니다.'));
    }
  }
});

// 상품 목록 조회 (검색, 필터링, 페이지네이션)
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('category').optional().isIn(['giftcard', 'computer', 'interior', 'electronics', 'fashion', 'beauty', 'sports', 'books', 'other']),
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 }),
  query('sort').optional().isIn(['newest', 'oldest', 'price_asc', 'price_desc', 'rating', 'popular'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '검색 조건을 확인해주세요.',
        errors: errors.array() 
      });
    }

    const {
      page = 1,
      limit = 20,
      category,
      minPrice,
      maxPrice,
      sort = 'newest',
      search,
      isFeatured,
      isOnSale
    } = req.query;

    // 검색 조건 구성
    const filter = { status: 'active' };
    
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }
    if (search) {
      filter.$text = { $search: search };
    }
    if (isFeatured === 'true') filter.isFeatured = true;
    if (isOnSale === 'true') filter.isOnSale = true;

    // 정렬 조건
    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'price_asc':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
        sortOption = { price: -1 };
        break;
      case 'rating':
        sortOption = { 'stats.rating.average': -1 };
        break;
      case 'popular':
        sortOption = { 'stats.sales': -1 };
        break;
    }

    // 페이지네이션
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('seller', 'name')
        .sort(sortOption)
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
        totalProducts: total,
        hasNext: skip + parseInt(limit) < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('상품 목록 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 상품 상세 조회
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'name email phone')
      .lean();

    if (!product) {
      return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }

    if (product.status !== 'active') {
      return res.status(404).json({ message: '판매 중인 상품이 아닙니다.' });
    }

    // 조회수 증가
    await Product.findByIdAndUpdate(req.params.id, {
      $inc: { 'stats.views': 1 }
    });

    res.json({ product });

  } catch (error) {
    console.error('상품 상세 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 상품 등록 (판매자만)
router.post('/', [
  auth,
  userOnly,
  upload.array('images', 10),
  body('title').trim().isLength({ min: 2, max: 100 }),
  body('description').trim().isLength({ min: 10 }),
  body('category').isIn(['giftcard', 'computer', 'interior', 'electronics', 'fashion', 'beauty', 'sports', 'books', 'other']),
  body('price').isFloat({ min: 0 }),
  body('stock').isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '상품 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const {
      title,
      description,
      category,
      subcategory,
      price,
      originalPrice,
      discount,
      stock,
      sku,
      options,
      attributes,
      shipping,
      tags,
      seo
    } = req.body;

    // 이미지 처리
    const images = req.files ? req.files.map((file, index) => ({
      url: `/uploads/products/${file.filename}`,
      alt: `${title} 이미지 ${index + 1}`,
      isMain: index === 0
    })) : [];

    const product = new Product({
      title,
      description,
      category,
      subcategory,
      price: parseFloat(price),
      originalPrice: originalPrice ? parseFloat(originalPrice) : undefined,
      discount: discount ? parseFloat(discount) : 0,
      stock: parseInt(stock),
      sku,
      images,
      seller: req.user.id,
      options: options ? JSON.parse(options) : [],
      attributes: attributes ? JSON.parse(attributes) : {},
      shipping: shipping ? JSON.parse(shipping) : {},
      tags: tags ? JSON.parse(tags) : [],
      seo: seo ? JSON.parse(seo) : {}
    });

    await product.save();

    res.status(201).json({
      message: '상품이 등록되었습니다.',
      product
    });

  } catch (error) {
    console.error('상품 등록 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 상품 수정 (판매자만)
router.put('/:id', [
  auth,
  userOnly,
  upload.array('images', 10),
  body('title').optional().trim().isLength({ min: 2, max: 100 }),
  body('description').optional().trim().isLength({ min: 10 }),
  body('price').optional().isFloat({ min: 0 }),
  body('stock').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: '상품 정보를 확인해주세요.',
        errors: errors.array() 
      });
    }

    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }

    // 판매자 확인
    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({ message: '상품을 수정할 권한이 없습니다.' });
    }

    // 업데이트할 필드들
    const updateFields = req.body;
    
    // 이미지 처리
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file, index) => ({
        url: `/uploads/products/${file.filename}`,
        alt: `${updateFields.title || product.title} 이미지 ${index + 1}`,
        isMain: index === 0
      }));
      
      updateFields.images = [...product.images, ...newImages];
    }

    // JSON 필드 파싱
    if (updateFields.options) {
      updateFields.options = JSON.parse(updateFields.options);
    }
    if (updateFields.attributes) {
      updateFields.attributes = JSON.parse(updateFields.attributes);
    }
    if (updateFields.shipping) {
      updateFields.shipping = JSON.parse(updateFields.shipping);
    }
    if (updateFields.tags) {
      updateFields.tags = JSON.parse(updateFields.tags);
    }
    if (updateFields.seo) {
      updateFields.seo = JSON.parse(updateFields.seo);
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    );

    res.json({
      message: '상품이 수정되었습니다.',
      product: updatedProduct
    });

  } catch (error) {
    console.error('상품 수정 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 상품 삭제 (판매자만)
router.delete('/:id', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }

    // 판매자 확인
    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({ message: '상품을 삭제할 권한이 없습니다.' });
    }

    // 소프트 삭제 (상태 변경)
    product.status = 'discontinued';
    await product.save();

    res.json({ message: '상품이 삭제되었습니다.' });

  } catch (error) {
    console.error('상품 삭제 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// 카테고리별 상품 통계
router.get('/stats/categories', async (req, res) => {
  try {
    const stats = await Product.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          averagePrice: { $avg: '$price' },
          totalStock: { $sum: '$stock' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({ stats });

  } catch (error) {
    console.error('카테고리 통계 조회 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;



