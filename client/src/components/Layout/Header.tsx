import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { FiMenu, FiX, FiUser, FiShoppingCart, FiSearch, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';

const HeaderContainer = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background-color: ${props => props.theme.colors.background.primary};
  border-bottom: 1px solid ${props => props.theme.colors.border.light};
  z-index: 1000;
  display: flex;
  align-items: center;
  padding: 0 ${props => props.theme.spacing.md};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    height: 56px;
    padding: 0 ${props => props.theme.spacing.sm};
  }
`;

const Logo = styled(Link)`
  font-size: ${props => props.theme.typography.fontSize.xl};
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  color: ${props => props.theme.colors.primary};
  text-decoration: none;
  margin-right: ${props => props.theme.spacing.lg};
  
  &:hover {
    color: ${props => props.theme.colors.primary};
  }
`;

const Nav = styled.nav<{ isOpen: boolean }>`
  display: flex;
  align-items: center;
  flex: 1;
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    position: fixed;
    top: 56px;
    left: 0;
    right: 0;
    background-color: ${props => props.theme.colors.background.primary};
    border-bottom: 1px solid ${props => props.theme.colors.border.light};
    flex-direction: column;
    padding: ${props => props.theme.spacing.md};
    transform: ${props => props.isOpen ? 'translateY(0)' : 'translateY(-100%)'};
    transition: transform 0.3s ease;
    box-shadow: ${props => props.theme.shadows.md};
  }
`;

const NavLink = styled(Link)<{ isActive: boolean }>`
  color: ${props => props.isActive ? props.theme.colors.primary : props.theme.colors.text.primary};
  text-decoration: none;
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  border-radius: ${props => props.theme.borderRadius.md};
  font-weight: ${props => props.isActive ? props.theme.typography.fontWeight.medium : props.theme.typography.fontWeight.normal};
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${props => props.theme.colors.background.secondary};
    color: ${props => props.theme.colors.primary};
  }
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    width: 100%;
    text-align: center;
    margin: ${props => props.theme.spacing.xs} 0;
  }
`;

const SearchContainer = styled.div`
  display: flex;
  align-items: center;
  background-color: ${props => props.theme.colors.background.secondary};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  margin: 0 ${props => props.theme.spacing.md};
  flex: 1;
  max-width: 400px;
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    margin: ${props => props.theme.spacing.sm} 0;
    max-width: none;
  }
`;

const SearchInput = styled.input`
  border: none;
  background: transparent;
  outline: none;
  flex: 1;
  font-size: ${props => props.theme.typography.fontSize.sm};
  color: ${props => props.theme.colors.text.primary};
  
  &::placeholder {
    color: ${props => props.theme.colors.text.muted};
  }
`;

const SearchIcon = styled(FiSearch)`
  color: ${props => props.theme.colors.text.muted};
  margin-right: ${props => props.theme.spacing.sm};
`;

const UserActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    flex-direction: column;
    width: 100%;
    gap: ${props => props.theme.spacing.xs};
  }
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: ${props => props.theme.colors.background.secondary};
  color: ${props => props.theme.colors.text.primary};
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${props => props.theme.colors.primary};
    color: ${props => props.theme.colors.white};
  }
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    width: 100%;
    height: 44px;
    border-radius: ${props => props.theme.borderRadius.md};
  }
`;

const MobileMenuButton = styled.button`
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: ${props => props.theme.colors.background.secondary};
  color: ${props => props.theme.colors.text.primary};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    display: flex;
  }
`;

const UserMenu = styled.div`
  position: relative;
`;

const UserDropdown = styled.div<{ isOpen: boolean }>`
  position: absolute;
  top: 100%;
  right: 0;
  background-color: ${props => props.theme.colors.background.primary};
  border: 1px solid ${props => props.theme.colors.border.light};
  border-radius: ${props => props.theme.borderRadius.md};
  box-shadow: ${props => props.theme.shadows.lg};
  min-width: 200px;
  display: ${props => props.isOpen ? 'block' : 'none'};
  z-index: 1001;
`;

const DropdownItem = styled(Link)`
  display: block;
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  color: ${props => props.theme.colors.text.primary};
  text-decoration: none;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: ${props => props.theme.colors.background.secondary};
  }
  
  &:first-child {
    border-radius: ${props => props.theme.borderRadius.md} ${props => props.theme.borderRadius.md} 0 0;
  }
  
  &:last-child {
    border-radius: 0 0 ${props => props.theme.borderRadius.md} ${props => props.theme.borderRadius.md};
  }
`;

const LogoutButton = styled.button`
  display: block;
  width: 100%;
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  color: ${props => props.theme.colors.danger};
  text-decoration: none;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: ${props => props.theme.colors.background.secondary};
  }
`;

const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsUserMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <HeaderContainer>
      <Logo to="/">핫마켓</Logo>
      
      <MobileMenuButton onClick={toggleMobileMenu}>
        {isMobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
      </MobileMenuButton>

      <Nav isOpen={isMobileMenuOpen}>
        <NavLink to="/" isActive={isActive('/')}>
          홈
        </NavLink>
        <NavLink to="/products" isActive={isActive('/products')}>
          상품
        </NavLink>
        
        {isAuthenticated && (
          <>
            <NavLink to="/orders" isActive={isActive('/orders')}>
              주문내역
            </NavLink>
            {user?.role === 'distributor' && (
              <NavLink to="/distributor/dashboard" isActive={location.pathname.startsWith('/distributor')}>
                총판센터
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin/dashboard" isActive={location.pathname.startsWith('/admin')}>
                관리자
              </NavLink>
            )}
          </>
        )}

        <SearchContainer>
          <SearchIcon size={18} />
          <form onSubmit={handleSearch}>
            <SearchInput
              type="text"
              placeholder="상품을 검색하세요..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
        </SearchContainer>

        <UserActions>
          {isAuthenticated ? (
            <>
              <ActionButton as={Link} to="/cart">
                <FiShoppingCart size={18} />
              </ActionButton>
              
              <UserMenu>
                <ActionButton onClick={toggleUserMenu}>
                  <FiUser size={18} />
                </ActionButton>
                <UserDropdown isOpen={isUserMenuOpen}>
                  <DropdownItem to="/profile" onClick={() => setIsUserMenuOpen(false)}>
                    프로필
                  </DropdownItem>
                  {user?.role === 'distributor' && (
                    <DropdownItem to="/distributor/commissions" onClick={() => setIsUserMenuOpen(false)}>
                      수수료 관리
                    </DropdownItem>
                  )}
                  <LogoutButton onClick={handleLogout}>
                    로그아웃
                  </LogoutButton>
                </UserDropdown>
              </UserMenu>
            </>
          ) : (
            <>
              <ActionButton as={Link} to="/login">
                로그인
              </ActionButton>
              <ActionButton as={Link} to="/register">
                회원가입
              </ActionButton>
            </>
          )}
        </UserActions>
      </Nav>
    </HeaderContainer>
  );
};

export default Header;



