import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { FiStar, FiShoppingCart, FiEye } from 'react-icons/fi';

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: ${props => props.theme.spacing.lg};
`;

const ProductCard = styled(Link)`
  background-color: ${props => props.theme.colors.background.primary};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.sm};
  overflow: hidden;
  text-decoration: none;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: ${props => props.theme.shadows.lg};
  }
`;

const ProductImage = styled.div`
  width: 100%;
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: ${props => props.theme.typography.fontSize.lg};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
`;

const ProductInfo = styled.div`
  padding: ${props => props.theme.spacing.lg};
`;

const ProductTitle = styled.h3`
  font-size: ${props => props.theme.typography.fontSize.lg};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text.primary};
  margin-bottom: ${props => props.theme.spacing.sm};
  line-height: ${props => props.theme.typography.lineHeight.tight};
`;

const ProductPrice = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  margin-bottom: ${props => props.theme.spacing.md};
`;

const CurrentPrice = styled.span`
  font-size: ${props => props.theme.typography.fontSize.xl};
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  color: ${props => props.theme.colors.primary};
`;

const OriginalPrice = styled.span`
  font-size: ${props => props.theme.typography.fontSize.md};
  color: ${props => props.theme.colors.text.muted};
  text-decoration: line-through;
`;

const ProductRating = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.xs};
  margin-bottom: ${props => props.theme.spacing.md};
`;

const RatingStars = styled.div`
  display: flex;
  gap: 2px;
`;

const StarIcon = styled(FiStar)<{ filled: boolean }>`
  color: ${props => props.filled ? '#ffc107' : props.theme.colors.gray[300]};
  font-size: 14px;
`;

const RatingText = styled.span`
  color: ${props => props.theme.colors.text.secondary};
  font-size: ${props => props.theme.typography.fontSize.sm};
`;

const ProductActions = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.sm};
`;

const ActionButton = styled.button`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${props => props.theme.spacing.xs};
  padding: ${props => props.theme.spacing.sm};
  border: 1px solid ${props => props.theme.colors.border.light};
  border-radius: ${props => props.theme.borderRadius.md};
  background-color: ${props => props.theme.colors.background.secondary};
  color: ${props => props.theme.colors.text.primary};
  font-size: ${props => props.theme.typography.fontSize.sm};
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${props => props.theme.colors.primary};
    color: ${props => props.theme.colors.white};
    border-color: ${props => props.theme.colors.primary};
  }
`;

// 임시 데이터
const featuredProducts = [
  {
    id: '1',
    title: '스타벅스 상품권 5만원',
    currentPrice: 45000,
    originalPrice: 50000,
    rating: 4.8,
    reviewCount: 123,
    image: '상품권 이미지'
  },
  {
    id: '2',
    title: 'MacBook Pro 13인치 M2',
    currentPrice: 1500000,
    originalPrice: 1800000,
    rating: 4.9,
    reviewCount: 45,
    image: 'MacBook 이미지'
  },
  {
    id: '3',
    title: '무지 원목 식탁 4인용',
    currentPrice: 280000,
    originalPrice: 350000,
    rating: 4.7,
    reviewCount: 78,
    image: '식탁 이미지'
  },
  {
    id: '4',
    title: 'iPhone 15 Pro 128GB',
    currentPrice: 1200000,
    originalPrice: 1350000,
    rating: 4.8,
    reviewCount: 156,
    image: 'iPhone 이미지'
  }
];

const FeaturedProducts: React.FC = () => {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <StarIcon key={index} filled={index < Math.floor(rating)} />
    ));
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  return (
    <ProductGrid>
      {featuredProducts.map((product) => (
        <ProductCard key={product.id} to={`/products/${product.id}`}>
          <ProductImage>{product.image}</ProductImage>
          <ProductInfo>
            <ProductTitle>{product.title}</ProductTitle>
            <ProductPrice>
              <CurrentPrice>₩{formatPrice(product.currentPrice)}</CurrentPrice>
              <OriginalPrice>₩{formatPrice(product.originalPrice)}</OriginalPrice>
            </ProductPrice>
            <ProductRating>
              <RatingStars>
                {renderStars(product.rating)}
              </RatingStars>
              <RatingText>({product.reviewCount})</RatingText>
            </ProductRating>
            <ProductActions>
              <ActionButton>
                <FiEye size={16} />
                보기
              </ActionButton>
              <ActionButton>
                <FiShoppingCart size={16} />
                장바구니
              </ActionButton>
            </ProductActions>
          </ProductInfo>
        </ProductCard>
      ))}
    </ProductGrid>
  );
};

export default FeaturedProducts;



