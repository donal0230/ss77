import React from 'react';
import { Outlet } from 'react-router-dom';
import styled from 'styled-components';
import Header from './Header';
import Footer from './Footer';
import { useAuth } from '../../contexts/AuthContext';

const LayoutContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: ${props => props.theme.colors.background.secondary};
`;

const MainContent = styled.main`
  flex: 1;
  padding-top: 60px; /* 헤더 높이만큼 여백 */
  padding-bottom: 60px; /* 푸터 높이만큼 여백 */
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    padding-top: 56px;
    padding-bottom: 56px;
  }
`;

const Layout: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <LayoutContainer>
      <Header />
      <MainContent>
        <Outlet />
      </MainContent>
      <Footer />
    </LayoutContainer>
  );
};

export default Layout;



