import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { FiEye, FiEyeOff, FiMail, FiLock, FiUser, FiPhone, FiGift } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

const RegisterContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary} 0%, #ff8c42 100%);
  padding: ${props => props.theme.spacing.md};
`;

const RegisterCard = styled.div`
  background-color: ${props => props.theme.colors.background.primary};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xl};
  padding: ${props => props.theme.spacing.xxl};
  width: 100%;
  max-width: 450px;
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    padding: ${props => props.theme.spacing.xl};
  }
`;

const Logo = styled.div`
  text-align: center;
  margin-bottom: ${props => props.theme.spacing.xl};
  
  h1 {
    font-size: ${props => props.theme.typography.fontSize.xxl};
    font-weight: ${props => props.theme.typography.fontWeight.bold};
    color: ${props => props.theme.colors.primary};
    margin-bottom: ${props => props.theme.spacing.sm};
  }
  
  p {
    color: ${props => props.theme.colors.text.secondary};
    font-size: ${props => props.theme.typography.fontSize.sm};
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.lg};
`;

const InputGroup = styled.div`
  position: relative;
`;

const Input = styled.input<{ hasError: boolean }>`
  width: 100%;
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.md} ${props => props.theme.spacing.md} 48px;
  border: 2px solid ${props => props.hasError ? props.theme.colors.danger : props.theme.colors.border.light};
  border-radius: ${props => props.theme.borderRadius.lg};
  font-size: ${props => props.theme.typography.fontSize.md};
  background-color: ${props => props.theme.colors.background.secondary};
  transition: all 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    background-color: ${props => props.theme.colors.background.primary};
  }
  
  &::placeholder {
    color: ${props => props.theme.colors.text.muted};
  }
`;

const InputIcon = styled.div`
  position: absolute;
  left: ${props => props.theme.spacing.md};
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.theme.colors.text.muted};
  z-index: 1;
`;

const PasswordToggle = styled.button`
  position: absolute;
  right: ${props => props.theme.spacing.md};
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: ${props => props.theme.colors.text.muted};
  cursor: pointer;
  padding: ${props => props.theme.spacing.xs};
  
  &:hover {
    color: ${props => props.theme.colors.text.primary};
  }
`;

const ErrorMessage = styled.span`
  color: ${props => props.theme.colors.danger};
  font-size: ${props => props.theme.typography.fontSize.sm};
  margin-top: ${props => props.theme.spacing.xs};
  display: block;
`;

const ReferralSection = styled.div`
  background-color: ${props => props.theme.colors.background.secondary};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.md};
  border: 1px solid ${props => props.theme.colors.border.light};
`;

const ReferralLabel = styled.label`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  color: ${props => props.theme.colors.text.primary};
  font-size: ${props => props.theme.typography.fontSize.sm};
  margin-bottom: ${props => props.theme.spacing.sm};
  cursor: pointer;
`;

const ReferralInput = styled.input`
  width: 100%;
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  border: 1px solid ${props => props.theme.colors.border.light};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: ${props => props.theme.typography.fontSize.sm};
  background-color: ${props => props.theme.colors.background.primary};
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const ReferralInfo = styled.p`
  color: ${props => props.theme.colors.text.muted};
  font-size: ${props => props.theme.typography.fontSize.xs};
  margin-top: ${props => props.theme.spacing.xs};
  line-height: ${props => props.theme.typography.lineHeight.relaxed};
`;

const CheckboxGroup = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${props => props.theme.spacing.sm};
`;

const Checkbox = styled.input`
  margin-top: 2px;
`;

const CheckboxLabel = styled.label`
  color: ${props => props.theme.colors.text.secondary};
  font-size: ${props => props.theme.typography.fontSize.sm};
  line-height: ${props => props.theme.typography.lineHeight.relaxed};
  cursor: pointer;
  
  a {
    color: ${props => props.theme.colors.primary};
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const SubmitButton = styled.button<{ isLoading: boolean }>`
  width: 100%;
  padding: ${props => props.theme.spacing.md};
  background-color: ${props => props.isLoading ? props.theme.colors.gray[400] : props.theme.colors.primary};
  color: ${props => props.theme.colors.white};
  border: none;
  border-radius: ${props => props.theme.borderRadius.lg};
  font-size: ${props => props.theme.typography.fontSize.md};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  cursor: ${props => props.isLoading ? 'not-allowed' : 'pointer'};
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background-color: ${props => props.theme.colors.primary};
    transform: translateY(-1px);
  }
  
  &:disabled {
    opacity: 0.7;
  }
`;

const LoginLink = styled.div`
  text-align: center;
  margin-top: ${props => props.theme.spacing.lg};
  
  p {
    color: ${props => props.theme.colors.text.secondary};
    font-size: ${props => props.theme.typography.fontSize.sm};
    margin-bottom: ${props => props.theme.spacing.sm};
  }
  
  a {
    color: ${props => props.theme.colors.primary};
    text-decoration: none;
    font-weight: ${props => props.theme.typography.fontWeight.medium};
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

interface RegisterFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  referralCode?: string;
  agreeTerms: boolean;
  agreePrivacy: boolean;
}

const Register: React.FC = () => {
  const { register: registerUser, isLoading } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [hasReferralCode, setHasReferralCode] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const { confirmPassword, agreeTerms, agreePrivacy, ...userData } = data;
      await registerUser(userData);
      navigate('/');
    } catch (error) {
      // 에러는 AuthContext에서 처리됨
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  return (
    <RegisterContainer>
      <Helmet>
        <title>회원가입 - 핫마켓</title>
        <meta name="description" content="핫마켓에 회원가입하여 다양한 상품을 구매하고 총판 혜택을 받아보세요." />
      </Helmet>

      <RegisterCard>
        <Logo>
          <h1>핫마켓</h1>
          <p>새로운 계정을 만들어보세요</p>
        </Logo>

        <Form onSubmit={handleSubmit(onSubmit)}>
          <InputGroup>
            <InputIcon>
              <FiUser size={20} />
            </InputIcon>
            <Input
              type="text"
              placeholder="이름을 입력하세요"
              hasError={!!errors.name}
              {...register('name', {
                required: '이름을 입력해주세요',
                minLength: {
                  value: 2,
                  message: '이름은 최소 2자 이상이어야 합니다',
                },
              })}
            />
            {errors.name && <ErrorMessage>{errors.name.message}</ErrorMessage>}
          </InputGroup>

          <InputGroup>
            <InputIcon>
              <FiMail size={20} />
            </InputIcon>
            <Input
              type="email"
              placeholder="이메일을 입력하세요"
              hasError={!!errors.email}
              {...register('email', {
                required: '이메일을 입력해주세요',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: '올바른 이메일 형식이 아닙니다',
                },
              })}
            />
            {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}
          </InputGroup>

          <InputGroup>
            <InputIcon>
              <FiPhone size={20} />
            </InputIcon>
            <Input
              type="tel"
              placeholder="휴대폰 번호를 입력하세요"
              hasError={!!errors.phone}
              {...register('phone', {
                required: '휴대폰 번호를 입력해주세요',
                pattern: {
                  value: /^01[0-9]-?[0-9]{4}-?[0-9]{4}$/,
                  message: '올바른 휴대폰 번호 형식이 아닙니다',
                },
              })}
            />
            {errors.phone && <ErrorMessage>{errors.phone.message}</ErrorMessage>}
          </InputGroup>

          <InputGroup>
            <InputIcon>
              <FiLock size={20} />
            </InputIcon>
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="비밀번호를 입력하세요"
              hasError={!!errors.password}
              {...register('password', {
                required: '비밀번호를 입력해주세요',
                minLength: {
                  value: 6,
                  message: '비밀번호는 최소 6자 이상이어야 합니다',
                },
              })}
            />
            <PasswordToggle type="button" onClick={togglePasswordVisibility}>
              {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
            </PasswordToggle>
            {errors.password && <ErrorMessage>{errors.password.message}</ErrorMessage>}
          </InputGroup>

          <InputGroup>
            <InputIcon>
              <FiLock size={20} />
            </InputIcon>
            <Input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="비밀번호를 다시 입력하세요"
              hasError={!!errors.confirmPassword}
              {...register('confirmPassword', {
                required: '비밀번호 확인을 입력해주세요',
                validate: (value) =>
                  value === password || '비밀번호가 일치하지 않습니다',
              })}
            />
            <PasswordToggle type="button" onClick={toggleConfirmPasswordVisibility}>
              {showConfirmPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
            </PasswordToggle>
            {errors.confirmPassword && <ErrorMessage>{errors.confirmPassword.message}</ErrorMessage>}
          </InputGroup>

          <ReferralSection>
            <ReferralLabel>
              <input
                type="checkbox"
                checked={hasReferralCode}
                onChange={(e) => setHasReferralCode(e.target.checked)}
              />
              <FiGift size={16} />
              추천인 코드가 있으신가요?
            </ReferralLabel>
            
            {hasReferralCode && (
              <>
                <ReferralInput
                  type="text"
                  placeholder="추천인 코드를 입력하세요"
                  {...register('referralCode', {
                    required: hasReferralCode ? '추천인 코드를 입력해주세요' : false,
                  })}
                />
                <ReferralInfo>
                  추천인 코드를 입력하시면 가입 후 추가 혜택을 받으실 수 있습니다.
                </ReferralInfo>
                {errors.referralCode && <ErrorMessage>{errors.referralCode.message}</ErrorMessage>}
              </>
            )}
          </ReferralSection>

          <CheckboxGroup>
            <Checkbox
              type="checkbox"
              {...register('agreeTerms', {
                required: '이용약관에 동의해주세요',
              })}
            />
            <CheckboxLabel>
              <Link to="/terms" target="_blank">이용약관</Link>에 동의합니다
            </CheckboxLabel>
          </CheckboxGroup>
          {errors.agreeTerms && <ErrorMessage>{errors.agreeTerms.message}</ErrorMessage>}

          <CheckboxGroup>
            <Checkbox
              type="checkbox"
              {...register('agreePrivacy', {
                required: '개인정보처리방침에 동의해주세요',
              })}
            />
            <CheckboxLabel>
              <Link to="/privacy" target="_blank">개인정보처리방침</Link>에 동의합니다
            </CheckboxLabel>
          </CheckboxGroup>
          {errors.agreePrivacy && <ErrorMessage>{errors.agreePrivacy.message}</ErrorMessage>}

          <SubmitButton type="submit" isLoading={isLoading} disabled={isLoading}>
            {isLoading ? <LoadingSpinner size="sm" /> : '회원가입'}
          </SubmitButton>

          <LoginLink>
            <p>이미 계정이 있으신가요?</p>
            <Link to="/login">로그인하기</Link>
          </LoginLink>
        </Form>
      </RegisterCard>
    </RegisterContainer>
  );
};

export default Register;



