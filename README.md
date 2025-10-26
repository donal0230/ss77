# 핫마켓 (HotMarket)

## 프로젝트 개요
핫마켓은 상품권, 컴퓨터, 인테리어 등을 판매하는 중개 플랫폼입니다.

## 주요 기능
- 🛍️ 상품 관리 (상품권, 컴퓨터, 인테리어 등)
- 💳 결제 시스템 (카드결제, 소액결제)
- 👥 사용자 관리 (유저, 총판, 어드민)
- 💰 총판 수수료 정산 시스템
- 📱 모바일 최적화 하이브리드 웹

## 기술 스택
- **Frontend**: React, TypeScript, PWA
- **Backend**: Node.js, Express, TypeScript
- **Database**: MongoDB
- **Payment**: 카드결제, 소액결제 API
- **Authentication**: JWT

## 설치 및 실행

### 전체 설치
```bash
npm run install-all
```

### 개발 서버 실행
```bash
npm run dev
```

### 개별 실행
```bash
# 백엔드만
npm run server

# 프론트엔드만
npm run client
```

## 프로젝트 구조
```
hotmarket/
├── client/          # React 프론트엔드
├── server/          # Node.js 백엔드
├── shared/          # 공통 타입 및 유틸리티
└── docs/           # 문서
```

## 사용자 역할
- **유저**: 상품 구매
- **총판**: 회원 유치 및 수수료 수령
- **어드민**: 전체 시스템 관리


