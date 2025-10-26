const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// MIME 타입 매핑
const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.mp4': 'video/mp4',
    '.woff': 'application/font-woff',
    '.ttf': 'application/font-ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.otf': 'application/font-otf',
    '.wasm': 'application/wasm'
};

const server = http.createServer((req, res) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    
    // CORS 헤더 추가
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // API 엔드포인트 처리
    if (req.url.startsWith('/api/')) {
        handleAPI(req, res);
        return;
    }
    
    // favicon.ico 요청 처리
    if (req.url === '/favicon.ico') {
        const faviconSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🔥</text></svg>`;
        res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
        res.end(faviconSvg);
        return;
    }
    
    // 정적 파일 서빙
    let filePath = '.' + req.url;
    
    // URL 파라미터 제거 (예: /?page=admin -> /)
    if (filePath.includes('?')) {
        filePath = filePath.split('?')[0];
    }
    
    if (filePath === './' || filePath === '.') {
        filePath = './index.html';
    }
    
    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeType = mimeTypes[extname] || 'application/octet-stream';
    
    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                // 404 에러
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>404 - 페이지를 찾을 수 없습니다</title>
                        <style>
                            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                            h1 { color: #e74c3c; }
                        </style>
                    </head>
                    <body>
                        <h1>404 - 페이지를 찾을 수 없습니다</h1>
                        <p>요청하신 페이지를 찾을 수 없습니다.</p>
                        <a href="/">홈으로 돌아가기</a>
                    </body>
                    </html>
                `, 'utf-8');
            } else {
                // 500 에러
                res.writeHead(500);
                res.end(`서버 오류: ${error.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': mimeType });
            res.end(content, 'utf-8');
        }
    });
});

// API 엔드포인트 처리
function handleAPI(req, res) {
    const url = req.url;
    
    if (url === '/api/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            status: 'OK',
            message: '핫마켓 서버가 정상적으로 실행 중입니다',
            timestamp: new Date().toISOString(),
            version: '1.0.0'
        }));
        return;
    }
    
    if (url === '/api/products') {
        const products = [
            {
                id: 1,
                name: '스타벅스 기프트카드 5만원',
                price: 50000,
                category: 'gift',
                image: 'https://via.placeholder.com/300x200?text=Starbucks+Gift+Card',
                description: '스타벅스에서 사용할 수 있는 기프트카드입니다.'
            },
            {
                id: 2,
                name: '맥북 프로 16인치',
                price: 3500000,
                category: 'computer',
                image: 'https://via.placeholder.com/300x200?text=MacBook+Pro',
                description: '최신 맥북 프로 16인치 모델입니다.'
            },
            {
                id: 3,
                name: '무지 인테리어 소파',
                price: 800000,
                category: 'interior',
                image: 'https://via.placeholder.com/300x200?text=Interior+Sofa',
                description: '모던한 디자인의 3인용 소파입니다.'
            }
        ];
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(products));
        return;
    }
    
    if (url === '/api/categories') {
        const categories = [
            { id: 'gift', name: '상품권', icon: '🎁' },
            { id: 'computer', name: '컴퓨터', icon: '💻' },
            { id: 'interior', name: '인테리어', icon: '🏠' }
        ];
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(categories));
        return;
    }
    
    // 404 API 에러
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
        error: 'API 엔드포인트를 찾을 수 없습니다',
        path: url
    }));
}

server.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('🚀 핫마켓 로컬 테스트 서버가 시작되었습니다!');
    console.log('='.repeat(60));
    console.log(`📱 로컬 주소: http://localhost:${PORT}`);
    console.log(`🌐 네트워크 주소: http://127.0.0.1:${PORT}`);
    console.log('='.repeat(60));
    console.log('📋 사용 가능한 API:');
    console.log(`   - GET  /api/health     - 서버 상태 확인`);
    console.log(`   - GET  /api/products   - 상품 목록`);
    console.log(`   - GET  /api/categories - 카테고리 목록`);
    console.log('='.repeat(60));
    console.log('서버를 중지하려면 Ctrl+C를 누르세요');
    console.log('='.repeat(60));
    
    // 브라우저 자동 열기
    const { exec } = require('child_process');
    exec(`start http://localhost:${PORT}`, (error) => {
        if (error) {
            console.log('브라우저를 자동으로 열 수 없습니다. 수동으로 http://localhost:3000 에 접속해주세요.');
        }
    });
});

// 에러 처리
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log(`❌ 포트 ${PORT}가 이미 사용 중입니다.`);
        console.log('다른 포트를 사용하거나 기존 프로세스를 종료해주세요.');
    } else {
        console.log('서버 오류:', err);
    }
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 서버를 종료합니다...');
    server.close(() => {
        console.log('✅ 서버가 정상적으로 종료되었습니다.');
        process.exit(0);
    });
});

