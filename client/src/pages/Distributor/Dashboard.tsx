import React from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet-async';

const DashboardContainer = styled.div`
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

const DistributorDashboard: React.FC = () => {
  return (
    <DashboardContainer>
      <Helmet>
        <title>총판 대시보드 - 핫마켓</title>
        <meta name="description" content="총판 대시보드에서 수수료와 추천인 현황을 확인하세요." />
      </Helmet>

      <Container>
        <PageTitle>총판 대시보드</PageTitle>
        
        <ComingSoon>
          <ComingSoonTitle>🚧 개발 중입니다</ComingSoonTitle>
          <ComingSoonText>
            총판 대시보드가 곧 출시됩니다.<br />
            수수료 현황과 추천인 관리를 확인하세요!
          </ComingSoonText>
        </ComingSoon>
      </Container>
    </DashboardContainer>
  );
};

export default DistributorDashboard;



