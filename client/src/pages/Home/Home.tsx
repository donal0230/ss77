import React from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiStar, FiUsers, FiShoppingBag, FiTrendingUp } from 'react-icons/fi';
import Hero from '../../components/Home/Hero';
import CategorySection from '../../components/Home/CategorySection';
import FeaturedProducts from '../../components/Home/FeaturedProducts';
import StatsSection from '../../components/Home/StatsSection';
import Testimonials from '../../components/Home/Testimonials';

const HomeContainer = styled.div`
  min-height: 100vh;
`;

const Section = styled.section`
  padding: ${props => props.theme.spacing.xxl} 0;
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    padding: ${props => props.theme.spacing.xl} 0;
  }
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${props => props.theme.spacing.md};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    padding: 0 ${props => props.theme.spacing.sm};
  }
`;

const SectionTitle = styled.h2`
  font-size: ${props => props.theme.typography.fontSize.xxl};
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  color: ${props => props.theme.colors.text.primary};
  text-align: center;
  margin-bottom: ${props => props.theme.spacing.lg};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    font-size: ${props => props.theme.typography.fontSize.xl};
  }
`;

const SectionSubtitle = styled.p`
  font-size: ${props => props.theme.typography.fontSize.lg};
  color: ${props => props.theme.colors.text.secondary};
  text-align: center;
  margin-bottom: ${props => props.theme.spacing.xl};
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    font-size: ${props => props.theme.typography.fontSize.md};
  }
`;

const CTAButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  background-color: ${props => props.theme.colors.primary};
  color: ${props => props.theme.colors.white};
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
  border-radius: ${props => props.theme.borderRadius.lg};
  text-decoration: none;
  font-weight: ${props => props.theme.typography.fontWeight.medium};
  transition: all 0.3s ease;
  margin: 0 auto;
  
  &:hover {
    background-color: ${props => props.theme.colors.primary};
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.lg};
  }
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${props => props.theme.spacing.xl};
  margin-bottom: ${props => props.theme.spacing.xxl};
`;

const FeatureCard = styled.div`
  text-align: center;
  padding: ${props => props.theme.spacing.xl};
  background-color: ${props => props.theme.colors.background.primary};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.sm};
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: ${props => props.theme.shadows.lg};
  }
`;

const FeatureIcon = styled.div`
  width: 80px;
  height: 80px;
  background-color: ${props => props.theme.colors.primary};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto ${props => props.theme.spacing.lg};
  color: ${props => props.theme.colors.white};
`;

const FeatureTitle = styled.h3`
  font-size: ${props => props.theme.typography.fontSize.lg};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text.primary};
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const FeatureDescription = styled.p`
  color: ${props => props.theme.colors.text.secondary};
  line-height: ${props => props.theme.typography.lineHeight.relaxed};
`;

const Home: React.FC = () => {
  return (
    <HomeContainer>
      <Helmet>
        <title>핫마켓 - 상품권, 컴퓨터, 인테리어 중개 플랫폼</title>
        <meta name="description" content="핫마켓에서 상품권, 컴퓨터, 인테리어 등 다양한 상품을 안전하고 편리하게 구매하세요. 최고의 중개 플랫폼에서 최적의 가격을 만나보세요." />
      </Helmet>

      <Hero />

      <Section>
        <Container>
          <SectionTitle>핫마켓의 특징</SectionTitle>
          <SectionSubtitle>
            안전하고 편리한 쇼핑 경험을 위한 핫마켓만의 특별한 서비스
          </SectionSubtitle>
          
          <FeaturesGrid>
            <FeatureCard>
              <FeatureIcon>
                <FiStar size={32} />
              </FeatureIcon>
              <FeatureTitle>검증된 상품</FeatureTitle>
              <FeatureDescription>
                모든 상품은 엄격한 검증 과정을 거쳐 등록되며, 
                품질과 안전성을 보장합니다.
              </FeatureDescription>
            </FeatureCard>

            <FeatureCard>
              <FeatureIcon>
                <FiUsers size={32} />
              </FeatureIcon>
              <FeatureTitle>총판 시스템</FeatureTitle>
              <FeatureDescription>
                회원 유치를 통한 수수료 수익 창출이 가능한 
                혁신적인 총판 시스템을 제공합니다.
              </FeatureDescription>
            </FeatureCard>

            <FeatureCard>
              <FeatureIcon>
                <FiShoppingBag size={32} />
              </FeatureIcon>
              <FeatureTitle>다양한 결제</FeatureTitle>
              <FeatureDescription>
                카드결제와 소액결제를 지원하여 
                편리한 결제 옵션을 제공합니다.
              </FeatureDescription>
            </FeatureCard>

            <FeatureCard>
              <FeatureIcon>
                <FiTrendingUp size={32} />
              </FeatureIcon>
              <FeatureTitle>최적의 가격</FeatureTitle>
              <FeatureDescription>
                중개 플랫폼의 장점을 살려 
                시장 최적가로 상품을 제공합니다.
              </FeatureDescription>
            </FeatureCard>
          </FeaturesGrid>
        </Container>
      </Section>

      <CategorySection />

      <FeaturedProducts />

      <StatsSection />

      <Testimonials />

      <Section style={{ backgroundColor: props => props.theme.colors.background.primary }}>
        <Container>
          <SectionTitle>지금 시작하세요</SectionTitle>
          <SectionSubtitle>
            핫마켓과 함께 새로운 쇼핑 경험을 시작해보세요. 
            다양한 상품과 혜택이 기다립니다.
          </SectionSubtitle>
          <div style={{ textAlign: 'center' }}>
            <CTAButton to="/products">
              상품 둘러보기
              <FiArrowRight size={20} />
            </CTAButton>
          </div>
        </Container>
      </Section>
    </HomeContainer>
  );
};

export default Home;



