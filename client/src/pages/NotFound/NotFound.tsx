import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Helmet } from 'react-helmet-async';
import { FiHome, FiArrowLeft } from 'react-icons/fi';

const NotFoundContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary} 0%, #ff8c42 100%);
  padding: ${props => props.theme.spacing.md};
`;

const NotFoundCard = styled.div`
  background-color: ${props => props.theme.colors.background.primary};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xl};
  padding: ${props => props.theme.spacing.xxl};
  text-align: center;
  max-width: 500px;
  width: 100%;
`;

const ErrorCode = styled.h1`
  font-size: 8rem;
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  color: ${props => props.theme.colors.primary};
  margin-bottom: ${props => props.theme.spacing.lg};
  line-height: 1;
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    font-size: 6rem;
  }
`;

const ErrorTitle = styled.h2`
  font-size: ${props => props.theme.typography.fontSize.xxl};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text.primary};
  margin-bottom: ${props => props.theme.spacing.md};
`;

const ErrorMessage = styled.p`
  color: ${props => props.theme.colors.text.secondary};
  font-size: ${props => props.theme.typography.fontSize.lg};
  margin-bottom: ${props => props.theme.spacing.xl};
  line-height: ${props => props.theme.typography.lineHeight.relaxed};
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.md};
  justify-content: center;
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    flex-direction: column;
  }
`;

const Button = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
  border-radius: ${props => props.theme.borderRadius.lg};
  text-decoration: none;
  font-weight: ${props => props.theme.typography.fontWeight.medium};
  transition: all 0.3s ease;
  
  &:first-child {
    background-color: ${props => props.theme.colors.primary};
    color: ${props => props.theme.colors.white};
    
    &:hover {
      background-color: ${props => props.theme.colors.primary};
      transform: translateY(-2px);
      box-shadow: ${props => props.theme.shadows.lg};
    }
  }
  
  &:last-child {
    background-color: transparent;
    color: ${props => props.theme.colors.text.primary};
    border: 2px solid ${props => props.theme.colors.border.medium};
    
    &:hover {
      background-color: ${props => props.theme.colors.background.secondary};
      border-color: ${props => props.theme.colors.primary};
    }
  }
`;

const NotFound: React.FC = () => {
  return (
    <NotFoundContainer>
      <Helmet>
        <title>페이지를 찾을 수 없습니다 - 핫마켓</title>
        <meta name="description" content="요청하신 페이지를 찾을 수 없습니다. 홈페이지로 돌아가거나 다른 페이지를 이용해보세요." />
      </Helmet>

      <NotFoundCard>
        <ErrorCode>404</ErrorCode>
        <ErrorTitle>페이지를 찾을 수 없습니다</ErrorTitle>
        <ErrorMessage>
          요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.<br />
          URL을 다시 확인하시거나 홈페이지로 돌아가세요.
        </ErrorMessage>
        
        <ButtonGroup>
          <Button to="/">
            <FiHome size={20} />
            홈으로 가기
          </Button>
          <Button to="javascript:history.back()">
            <FiArrowLeft size={20} />
            이전 페이지
          </Button>
        </ButtonGroup>
      </NotFoundCard>
    </NotFoundContainer>
  );
};

export default NotFound;



