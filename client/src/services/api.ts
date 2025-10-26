import axios from 'axios';

// API 기본 설정
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터
api.interceptors.request.use(
  (config) => {
    // 토큰이 있으면 헤더에 추가
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // 요청 로깅 (개발 환경에서만)
    if (process.env.NODE_ENV === 'development') {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, config.data);
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// 응답 인터셉터
api.interceptors.response.use(
  (response) => {
    // 응답 로깅 (개발 환경에서만)
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
    }
    
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', error);
    
    // 토큰 만료 시 로그아웃 처리
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// API 엔드포인트 타입 정의
export interface ApiResponse<T = any> {
  message: string;
  data?: T;
  [key: string]: any;
}

export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// 인증 관련 API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (userData: {
    email: string;
    password: string;
    name: string;
    phone: string;
    referralCode?: string;
  }) => api.post('/auth/register', userData),
  
  getMe: () => api.get('/auth/me'),
  
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
  
  becomeDistributor: () => api.post('/auth/become-distributor'),
  
  verifyToken: () => api.get('/auth/verify-token'),
};

// 사용자 관련 API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  
  updateProfile: (data: any) => api.put('/users/profile', data),
  
  uploadAvatar: (formData: FormData) =>
    api.post('/users/profile/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  getPaymentMethods: () => api.get('/users/payment-methods'),
  
  addPaymentMethod: (data: any) => api.post('/users/payment-methods', data),
  
  deletePaymentMethod: (id: string) => api.delete(`/users/payment-methods/${id}`),
  
  getReferrals: () => api.get('/users/referrals'),
  
  getReferralStats: () => api.get('/users/referrals/stats'),
  
  deactivateAccount: (reason?: string) => api.put('/users/deactivate', { reason }),
  
  getStats: () => api.get('/users/stats'),
};

// 상품 관련 API
export const productAPI = {
  getProducts: (params?: {
    page?: number;
    limit?: number;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
    search?: string;
    isFeatured?: boolean;
    isOnSale?: boolean;
  }) => api.get('/products', { params }),
  
  getProduct: (id: string) => api.get(`/products/${id}`),
  
  createProduct: (data: any) => api.post('/products', data),
  
  updateProduct: (id: string, data: any) => api.put(`/products/${id}`, data),
  
  deleteProduct: (id: string) => api.delete(`/products/${id}`),
  
  getCategoryStats: () => api.get('/products/stats/categories'),
};

// 주문 관련 API
export const orderAPI = {
  createOrder: (data: any) => api.post('/orders', data),
  
  getOrders: (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) => api.get('/orders', { params }),
  
  getOrder: (id: string) => api.get(`/orders/${id}`),
  
  updateOrderStatus: (id: string, data: any) => api.put(`/orders/${id}/status`, data),
  
  cancelOrder: (id: string) => api.put(`/orders/${id}/cancel`),
  
  completePayment: (id: string, data: any) => api.post(`/orders/${id}/payment`, data),
  
  getOrderStats: () => api.get('/orders/stats/overview'),
};

// 수수료 관련 API
export const commissionAPI = {
  getCommissions: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    year?: number;
    month?: number;
  }) => api.get('/commissions', { params }),
  
  getCommission: (id: string) => api.get(`/commissions/${id}`),
  
  getMonthlyStats: (year?: number) => api.get('/commissions/stats/monthly', { params: { year } }),
  
  getPendingCommissions: () => api.get('/commissions/pending/list'),
  
  requestSettlement: (data: any) => api.post('/commissions/request-settlement', data),
  
  approveCommission: (id: string, data: any) => api.put(`/commissions/${id}/approve`, data),
  
  payCommission: (id: string, data: any) => api.put(`/commissions/${id}/pay`, data),
  
  cancelCommission: (id: string, data: any) => api.put(`/commissions/${id}/cancel`, data),
  
  getAdminStats: () => api.get('/commissions/admin/stats/overview'),
};

// 관리자 관련 API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  
  getUsers: (params?: {
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
  }) => api.get('/admin/users', { params }),
  
  getUser: (id: string) => api.get(`/admin/users/${id}`),
  
  updateUserStatus: (id: string, data: any) => api.put(`/admin/users/${id}/status`, data),
  
  updateUserRole: (id: string, data: any) => api.put(`/admin/users/${id}/role`, data),
  
  getProducts: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    search?: string;
  }) => api.get('/admin/products', { params }),
  
  updateProductStatus: (id: string, data: any) => api.put(`/admin/products/${id}/status`, data),
  
  getOrders: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }) => api.get('/admin/orders', { params }),
  
  getCommissions: (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) => api.get('/admin/commissions', { params }),
  
  getSettings: () => api.get('/admin/settings'),
  
  updateSettings: (data: any) => api.put('/admin/settings', data),
};

// 파일 업로드 API
export const uploadAPI = {
  uploadImage: (formData: FormData) =>
    api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  uploadMultipleImages: (formData: FormData) =>
    api.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// 헬스 체크 API
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;



