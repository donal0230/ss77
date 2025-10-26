import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import api from '../services/api';

// 타입 정의
interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: 'user' | 'distributor' | 'admin';
  distributorCode?: string;
  profile?: {
    avatar?: string;
    address?: {
      street?: string;
      city?: string;
      zipCode?: string;
    };
    birthDate?: string;
    gender?: 'male' | 'female' | 'other';
  };
  stats?: {
    totalOrders: number;
    totalSpent: number;
    referralCount: number;
  };
  isVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  becomeDistributor: () => Promise<void>;
}

interface RegisterData {
  email: string;
  password: string;
  name: string;
  phone: string;
  referralCode?: string;
}

// 컨텍스트 생성
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// AuthProvider 컴포넌트
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  // 토큰 관리
  const getToken = () => localStorage.getItem('token');
  const setToken = (token: string) => localStorage.setItem('token', token);
  const removeToken = () => localStorage.removeItem('token');

  // API 기본 헤더 설정
  useEffect(() => {
    const token = getToken();
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  // 사용자 정보 조회
  const { data: userData, isLoading: userLoading, refetch } = useQuery(
    'user',
    async () => {
      const token = getToken();
      if (!token) return null;
      
      const response = await api.get('/auth/me');
      return response.data.user;
    },
    {
      enabled: !!getToken(),
      retry: false,
      onError: () => {
        removeToken();
        delete api.defaults.headers.common['Authorization'];
      }
    }
  );

  // 사용자 정보 업데이트
  useEffect(() => {
    setUser(userData || null);
    setIsLoading(userLoading);
  }, [userData, userLoading]);

  // 로그인
  const loginMutation = useMutation(
    async ({ email, password }: { email: string; password: string }) => {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    },
    {
      onSuccess: (data) => {
        setToken(data.token);
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        setUser(data.user);
        toast.success('로그인 성공!');
        queryClient.invalidateQueries('user');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || '로그인에 실패했습니다.';
        toast.error(message);
      }
    }
  );

  // 회원가입
  const registerMutation = useMutation(
    async (userData: RegisterData) => {
      const response = await api.post('/auth/register', userData);
      return response.data;
    },
    {
      onSuccess: (data) => {
        setToken(data.token);
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        setUser(data.user);
        toast.success('회원가입이 완료되었습니다!');
        queryClient.invalidateQueries('user');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || '회원가입에 실패했습니다.';
        toast.error(message);
      }
    }
  );

  // 프로필 업데이트
  const updateProfileMutation = useMutation(
    async (data: Partial<User>) => {
      const response = await api.put('/users/profile', data);
      return response.data;
    },
    {
      onSuccess: (data) => {
        setUser(data.user);
        toast.success('프로필이 업데이트되었습니다.');
        queryClient.invalidateQueries('user');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || '프로필 업데이트에 실패했습니다.';
        toast.error(message);
      }
    }
  );

  // 총판 등록
  const becomeDistributorMutation = useMutation(
    async () => {
      const response = await api.post('/auth/become-distributor');
      return response.data;
    },
    {
      onSuccess: (data) => {
        setUser(prev => prev ? { ...prev, role: 'distributor', distributorCode: data.distributorCode } : null);
        toast.success('총판 등록이 완료되었습니다!');
        queryClient.invalidateQueries('user');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || '총판 등록에 실패했습니다.';
        toast.error(message);
      }
    }
  );

  // 로그아웃
  const logout = () => {
    removeToken();
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    queryClient.clear();
    toast.success('로그아웃되었습니다.');
  };

  // 함수들
  const login = async (email: string, password: string) => {
    await loginMutation.mutateAsync({ email, password });
  };

  const register = async (userData: RegisterData) => {
    await registerMutation.mutateAsync(userData);
  };

  const updateProfile = async (data: Partial<User>) => {
    await updateProfileMutation.mutateAsync(data);
  };

  const becomeDistributor = async () => {
    await becomeDistributorMutation.mutateAsync();
  };

  const value: AuthContextType = {
    user,
    isLoading: isLoading || loginMutation.isLoading || registerMutation.isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    becomeDistributor
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// useAuth 훅
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;



