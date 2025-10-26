import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { FiMail, FiPhone, FiMapPin, FiFacebook, FiInstagram, FiTwitter } from 'react-icons/fi';

const FooterContainer = styled.footer`
  background-color: ${props => props.theme.colors.background.primary};
  border-top: 1px solid ${props => props.theme.colors.border.light};
  padding: ${props => props.theme.spacing.xl} 0 ${props => props.theme.spacing.lg};
  margin-top: auto;
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${props => props.theme.spacing.md};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    padding: 0 ${props => props.theme.spacing.sm};
  }
`;

const FooterGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: ${props => props.theme.spacing.xl};
  margin-bottom: ${props => props.theme.spacing.xl};
  
  @media (max-width: ${props => props.theme.breakpoints.tablet}) {
    grid-template-columns: 1fr 1fr;
    gap: ${props => props.theme.spacing.lg};
  }
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    grid-template-columns: 1fr;
    gap: ${props => props.theme.spacing.md};
  }
`;

const FooterSection = styled.div`
  h3 {
    font-size: ${props => props.theme.typography.fontSize.lg};
    font-weight: ${props => props.theme.typography.fontWeight.semibold};
    color: ${props => props.theme.colors.text.primary};
    margin-bottom: ${props => props.theme.spacing.md};
  }
  
  p {
    color: ${props => props.theme.colors.text.secondary};
    line-height: ${props => props.theme.typography.lineHeight.relaxed};
    margin-bottom: ${props => props.theme.spacing.sm};
  }
`;

const FooterLinks = styled.ul`
  list-style: none;
  
  li {
    margin-bottom: ${props => props.theme.spacing.sm};
  }
  
  a {
    color: ${props => props.theme.colors.text.secondary};
    text-decoration: none;
    transition: color 0.2s ease;
    
    &:hover {
      color: ${props => props.theme.colors.primary};
    }
  }
`;

const ContactInfo = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: ${props => props.theme.spacing.sm};
  color: ${props => props.theme.colors.text.secondary};
  
  svg {
    margin-right: ${props => props.theme.spacing.sm};
    color: ${props => props.theme.colors.primary};
  }
`;

const SocialLinks = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.sm};
  margin-top: ${props => props.theme.spacing.md};
`;

const SocialLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background-color: ${props => props.theme.colors.background.secondary};
  color: ${props => props.theme.colors.text.secondary};
  border-radius: 50%;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${props => props.theme.colors.primary};
    color: ${props => props.theme.colors.white};
    transform: translateY(-2px);
  }
`;

const FooterBottom = styled.div`
  border-top: 1px solid ${props => props.theme.colors.border.light};
  padding-top: ${props => props.theme.spacing.lg};
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    flex-direction: column;
    gap: ${props => props.theme.spacing.sm};
    text-align: center;
  }
`;

const Copyright = styled.p`
  color: ${props => props.theme.colors.text.muted};
  font-size: ${props => props.theme.typography.fontSize.sm};
`;

const FooterBottomLinks = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.lg};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    gap: ${props => props.theme.spacing.md};
  }
  
  a {
    color: ${props => props.theme.colors.text.muted};
    text-decoration: none;
    font-size: ${props => props.theme.typography.fontSize.sm};
    transition: color 0.2s ease;
    
    &:hover {
      color: ${props => props.theme.colors.primary};
    }
  }
`;

const Footer: React.FC = () => {
  return (
    <FooterContainer>
      <FooterContent>
        <FooterGrid>
          <FooterSection>
            <h3>핫마켓</h3>
            <p>
              상품권, 컴퓨터, 인테리어를 판매하는 중개 플랫폼입니다. 
              안전하고 편리한 쇼핑 경험을 제공합니다.
            </p>
            <SocialLinks>
              <SocialLink href="#" aria-label="Facebook">
                <FiFacebook size={20} />
              </SocialLink>
              <SocialLink href="#" aria-label="Instagram">
                <FiInstagram size={20} />
              </SocialLink>
              <SocialLink href="#" aria-label="Twitter">
                <FiTwitter size={20} />
              </SocialLink>
            </SocialLinks>
          </FooterSection>

          <FooterSection>
            <h3>쇼핑</h3>
            <FooterLinks>
              <li><Link to="/products?category=giftcard">상품권</Link></li>
              <li><Link to="/products?category=computer">컴퓨터</Link></li>
              <li><Link to="/products?category=interior">인테리어</Link></li>
              <li><Link to="/products?category=electronics">전자제품</Link></li>
              <li><Link to="/products?category=fashion">패션</Link></li>
            </FooterLinks>
          </FooterSection>

          <FooterSection>
            <h3>고객지원</h3>
            <FooterLinks>
              <li><Link to="/help">도움말</Link></li>
              <li><Link to="/faq">자주 묻는 질문</Link></li>
              <li><Link to="/contact">문의하기</Link></li>
              <li><Link to="/shipping">배송안내</Link></li>
              <li><Link to="/returns">반품/교환</Link></li>
            </FooterLinks>
          </FooterSection>

          <FooterSection>
            <h3>연락처</h3>
            <ContactInfo>
              <FiMail size={16} />
              <span>support@hotmarket.co.kr</span>
            </ContactInfo>
            <ContactInfo>
              <FiPhone size={16} />
              <span>1588-0000</span>
            </ContactInfo>
            <ContactInfo>
              <FiMapPin size={16} />
              <span>서울시 강남구 테헤란로 123</span>
            </ContactInfo>
          </FooterSection>
        </FooterGrid>

        <FooterBottom>
          <Copyright>
            © 2024 핫마켓. All rights reserved.
          </Copyright>
          <FooterBottomLinks>
            <Link to="/privacy">개인정보처리방침</Link>
            <Link to="/terms">이용약관</Link>
            <Link to="/sitemap">사이트맵</Link>
          </FooterBottomLinks>
        </FooterBottom>
      </FooterContent>
    </FooterContainer>
  );
};

export default Footer;



