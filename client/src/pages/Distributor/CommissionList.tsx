import React from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet-async';

const CommissionListContainer = styled.div`
  min-height: 100vh;
  padding: ${props => props.theme.spacing.xl} 0;
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${props => props.theme.spacing.md};
`;

const PageTitle = styled.h1`
  font-size: ${props => props.theme.typography.fontSize.xxl};
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  color: ${props => props.theme.colors.text.primary};
  text-align: center;
  margin-bottom: ${props => props.theme.spacing.xl};
`;

const ComingSoon = styled.div`
  text-align: center;
  padding: ${props => props.theme.spacing.xxl};
  background-color: ${props => props.theme.colors.background.primary};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.sm};
`;

const ComingSoonTitle = styled.h2`
  font-size: ${props => props.theme.typography.fontSize.xl};
  color: ${props => props.theme.colors.text.primary};
  margin-bottom: ${props => props.theme.spacing.md};
`;

const ComingSoonText = styled.p`
  color: ${props => props.theme.colors.text.secondary};
  font-size: ${props => props.theme.typography.fontSize.lg};
`;

const CommissionList: React.FC = () => {
  return (
    <CommissionListContainer>
      <Helmet>
        <title>수수료 관리 - 핫마켓</title>
        <meta name="description" content="총판 수수료 현황과 정산 내역을 확인하세요." />
      </Helmet>

      <Container>
        <PageTitle>수수료 관리</PageTitle>
        
        <ComingSoon>
          <ComingSoonTitle>🚧 개발 중입니다</ComingSoonTitle>
          <ComingSoonText>
            수수료 관리 페이지가 곧 출시됩니다.<br />
            수수료 현황과 정산 내역을 확인하세요!
          </ComingSoonText>
        </ComingSoon>
      </Container>
    </CommissionListContainer>
  );
};

export default CommissionList;



