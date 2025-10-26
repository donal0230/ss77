#!/usr/bin/env python3
import http.server
import socketserver
import webbrowser
import os
import sys

# 포트 설정
PORT = 8000

# 현재 디렉토리를 서버 루트로 설정
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # CORS 헤더 추가
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

def start_server():
    try:
        with socketserver.TCPServer(("", PORT), MyHTTPRequestHandler) as httpd:
            print(f"🚀 핫마켓 서버가 시작되었습니다!")
            print(f"📱 로컬 주소: http://localhost:{PORT}")
            print(f"🌐 네트워크 주소: http://127.0.0.1:{PORT}")
            print("=" * 50)
            print("서버를 중지하려면 Ctrl+C를 누르세요")
            print("=" * 50)
            
            # 브라우저 자동 열기
            webbrowser.open(f'http://localhost:{PORT}')
            
            # 서버 시작
            httpd.serve_forever()
            
    except OSError as e:
        if e.errno == 10048:  # Windows에서 포트가 이미 사용 중
            print(f"❌ 포트 {PORT}가 이미 사용 중입니다.")
            print("다른 포트를 시도하거나 기존 서버를 종료해주세요.")
        else:
            print(f"❌ 서버 시작 오류: {e}")
    except KeyboardInterrupt:
        print("\n🛑 서버가 중지되었습니다.")
    except Exception as e:
        print(f"❌ 예상치 못한 오류: {e}")

if __name__ == "__main__":
    start_server()



