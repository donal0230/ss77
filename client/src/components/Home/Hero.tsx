import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiPlay } from 'react-icons/fi';

const HeroSection = styled.section`
  background: linear-gradient(135deg, ${props => props.theme.colors.primary} 0%, #ff8c42 100%);
  color: ${props => props.theme.colors.white};
  padding: ${props => props.theme.spacing.xxl} 0;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/><circle cx="10" cy="60" r="0.5" fill="white" opacity="0.1"/><circle cx="90" cy="40" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
    opacity: 0.3;
  }
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${props => props.theme.spacing.md};
  position: relative;
  z-index: 1;
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    padding: 0 ${props => props.theme.spacing.sm};
  }
`;

const HeroContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${props => props.theme.spacing.xxl};
  align-items: center;
  
  @media (max-width: ${props => props.theme.breakpoints.tablet}) {
    grid-template-columns: 1fr;
    gap: ${props => props.theme.spacing.xl};
    text-align: center;
  }
`;

const HeroText = styled.div`
  h1 {
    font-size: 3.5rem;
    font-weight: ${props => props.theme.typography.fontWeight.bold};
    line-height: 1.2;
    margin-bottom: ${props => props.theme.spacing.lg};
    
    @media (max-width: ${props => props.theme.breakpoints.mobile}) {
      font-size: 2.5rem;
    }
  }
  
  p {
    font-size: ${props => props.theme.typography.fontSize.lg};
    line-height: ${props => props.theme.typography.lineHeight.relaxed};
    margin-bottom: ${props => props.theme.spacing.xl};
    opacity: 0.9;
    
    @media (max-width: ${props => props.theme.breakpoints.mobile}) {
      font-size: ${props => props.theme.typography.fontSize.md};
    }
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.md};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    flex-direction: column;
    align-items: center;
  }
`;

const PrimaryButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  background-color: ${props => props.theme.colors.white};
  color: ${props => props.theme.colors.primary};
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
  border-radius: ${props => props.theme.borderRadius.lg};
  text-decoration: none;
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  }
`;

const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  background-color: transparent;
  color: ${props => props.theme.colors.white};
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
  border: 2px solid ${props => props.theme.colors.white};
  border-radius: ${props => props.theme.borderRadius.lg};
  text-decoration: none;
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    background-color: ${props => props.theme.colors.white};
    color: ${props => props.theme.colors.primary};
  }
`;

const HeroImage = styled.div`
  position: relative;
  
  @media (max-width: ${props => props.theme.breakpoints.tablet}) {
    order: -1;
  }
`;

const ImageContainer = styled.div`
  position: relative;
  background: linear-gradient(45deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
  border-radius: ${props => props.theme.borderRadius.xl};
  padding: ${props => props.theme.spacing.xl};
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const FloatingCard = styled.div`
  position: absolute;
  background-color: ${props => props.theme.colors.white};
  color: ${props => props.theme.colors.text.primary};
  padding: ${props => props.theme.spacing.md};
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.lg};
  animation: float 3s ease-in-out infinite;
  
  &:nth-child(1) {
    top: 10%;
    right: -10%;
    animation-delay: 0s;
  }
  
  &:nth-child(2) {
    bottom: 20%;
    left: -15%;
    animation-delay: 1s;
  }
  
  &:nth-child(3) {
    top: 50%;
    right: -20%;
    animation-delay: 2s;
  }
  
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    display: none;
  }
`;

const CardTitle = styled.h4`
  font-size: ${props => props.theme.typography.fontSize.sm};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  margin-bottom: ${props => props.theme.spacing.xs};
`;

const CardValue = styled.p`
  font-size: ${props => props.theme.typography.fontSize.lg};
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  color: ${props => props.theme.colors.primary};
`;

const Hero: React.FC = () => {
  const handleVideoClick = () => {
    // 비디오 모달 열기 로직
    console.log('비디오 재생');
  };

  return (
    <HeroSection>
      <Container>
        <HeroContent>
          <HeroText>
            <h1>
              핫마켓에서<br />
              <span style={{ color: '#ffeb3b' }}>최고의 상품</span>을<br />
              만나보세요
            </h1>
            <p>
              상품권, 컴퓨터, 인테리어까지! 
              안전하고 편리한 중개 플랫폼에서 
              최적의 가격으로 구매하세요.
            </p>
            <ButtonGroup>
              <PrimaryButton to="/products">
                쇼핑 시작하기
                <FiArrowRight size={20} />
              </PrimaryButton>
              <SecondaryButton onClick={handleVideoClick}>
                <FiPlay size={20} />
                소개 영상
              </SecondaryButton>
            </ButtonGroup>
          </HeroText>

          <HeroImage>
            <ImageContainer>
              <div style={{ 
                width: '100%', 
                height: '400px', 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: 'bold'
              }}>
                핫마켓 대시보드
              </div>
              
              <FloatingCard>
                <CardTitle>총 상품 수</CardTitle>
                <CardValue>1,234</CardValue>
              </FloatingCard>
              
              <FloatingCard>
                <CardTitle>활성 사용자</CardTitle>
                <CardValue>5,678</CardValue>
              </FloatingCard>
              
              <FloatingCard>
                <CardTitle>월 거래액</CardTitle>
                <CardValue>₩12.3M</CardValue>
              </FloatingCard>
            </ImageContainer>
          </HeroImage>
        </HeroContent>
      </Container>
    </HeroSection>
  );
};

export default Hero;



