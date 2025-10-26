import React from 'react';
import styled from 'styled-components';
import { FiUsers, FiShoppingBag, FiTrendingUp, FiAward } from 'react-icons/fi';

const StatsContainer = styled.div`
  background: linear-gradient(135deg, ${props => props.theme.colors.primary} 0%, #ff8c42 100%);
  color: ${props => props.theme.colors.white};
  padding: ${props => props.theme.spacing.xxl} 0;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${props => props.theme.spacing.xl};
`;

const StatCard = styled.div`
  text-align: center;
  padding: ${props => props.theme.spacing.xl};
`;

const StatIcon = styled.div`
  width: 80px;
  height: 80px;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto ${props => props.theme.spacing.lg};
  color: ${props => props.theme.colors.white};
  backdrop-filter: blur(10px);
`;

const StatNumber = styled.h3`
  font-size: 3rem;
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  margin-bottom: ${props => props.theme.spacing.sm};
  color: ${props => props.theme.colors.white};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    font-size: 2.5rem;
  }
`;

const StatLabel = styled.p`
  font-size: ${props => props.theme.typography.fontSize.lg};
  color: rgba(255, 255, 255, 0.9);
  font-weight: ${props => props.theme.typography.fontWeight.medium};
`;

const stats = [
  {
    icon: FiUsers,
    number: '10,000+',
    label: '활성 사용자'
  },
  {
    icon: FiShoppingBag,
    number: '5,000+',
    label: '등록 상품'
  },
  {
    icon: FiTrendingUp,
    number: '₩50M+',
    label: '월 거래액'
  },
  {
    icon: FiAward,
    number: '98%',
    label: '고객 만족도'
  }
];

const StatsSection: React.FC = () => {
  return (
    <StatsContainer>
      <StatsGrid>
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <StatCard key={index}>
              <StatIcon>
                <IconComponent size={32} />
              </StatIcon>
              <StatNumber>{stat.number}</StatNumber>
              <StatLabel>{stat.label}</StatLabel>
            </StatCard>
          );
        })}
      </StatsGrid>
    </StatsContainer>
  );
};

export default StatsSection;



