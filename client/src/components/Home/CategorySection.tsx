import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { FiGift, FiMonitor, FiHome, FiSmartphone, FiShirt, FiHeart } from 'react-icons/fi';

const CategoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${props => props.theme.spacing.lg};
`;

const CategoryCard = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${props => props.theme.spacing.xl};
  background-color: ${props => props.theme.colors.background.primary};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.sm};
  text-decoration: none;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: ${props => props.theme.shadows.lg};
  }
`;

const CategoryIcon = styled.div`
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, #ff8c42);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: ${props => props.theme.spacing.md};
  color: ${props => props.theme.colors.white};
`;

const CategoryName = styled.h3`
  font-size: ${props => props.theme.typography.fontSize.lg};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text.primary};
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const CategoryDescription = styled.p`
  color: ${props => props.theme.colors.text.secondary};
  font-size: ${props => props.theme.typography.fontSize.sm};
  text-align: center;
  line-height: ${props => props.theme.typography.lineHeight.relaxed};
`;

const categories = [
  {
    id: 'giftcard',
    name: '상품권',
    description: '다양한 브랜드의 상품권을 최적가로',
    icon: FiGift,
    color: '#ff6b35'
  },
  {
    id: 'computer',
    name: '컴퓨터',
    description: 'PC, 노트북, 부품까지 모든 것',
    icon: FiMonitor,
    color: '#4ecdc4'
  },
  {
    id: 'interior',
    name: '인테리어',
    description: '집을 아름답게 만드는 아이템들',
    icon: FiHome,
    color: '#45b7d1'
  },
  {
    id: 'electronics',
    name: '전자제품',
    description: '스마트폰, 태블릿, 가전제품',
    icon: FiSmartphone,
    color: '#96ceb4'
  },
  {
    id: 'fashion',
    name: '패션',
    description: '트렌디한 의류와 액세서리',
    icon: FiShirt,
    color: '#feca57'
  },
  {
    id: 'beauty',
    name: '뷰티',
    description: '아름다움을 위한 모든 것',
    icon: FiHeart,
    color: '#ff9ff3'
  }
];

const CategorySection: React.FC = () => {
  return (
    <CategoryGrid>
      {categories.map((category) => {
        const IconComponent = category.icon;
        return (
          <CategoryCard key={category.id} to={`/products?category=${category.id}`}>
            <CategoryIcon>
              <IconComponent size={32} />
            </CategoryIcon>
            <CategoryName>{category.name}</CategoryName>
            <CategoryDescription>{category.description}</CategoryDescription>
          </CategoryCard>
        );
      })}
    </CategoryGrid>
  );
};

export default CategorySection;



