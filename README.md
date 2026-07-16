# 🤖 AI 데이터 처리 도구 - 데스크톱 앱

Windows, Mac, Linux에서 실행되는 데스크톱 애플리케이션입니다.

## 🚀 설치 및 실행

### 개발 모드

```bash
npm install
npm run dev
```

### 빌드

```bash
npm run build
```

생성된 실행 파일:
- **Windows**: `dist/AI 데이터 처리 도구 Setup.exe`
- **Mac**: `dist/AI 데이터 처리 도구.dmg`
- **Linux**: `dist/ai-data-processor.AppImage`

## ⚙️ 설정

### Gemini API 키 설정

1. `.env.local` 파일 생성 (`.env.example` 참고)
2. API 키 입력:
   ```env
   REACT_APP_GEMINI_API_KEY=your_key_here
   ```

### Supabase 설정 (선택사항)

```env
REACT_APP_SUPABASE_URL=your_url_here
REACT_APP_SUPABASE_ANON_KEY=your_key_here
```

## 📦 기술 스택

- **UI 프레임워크**: React 19
- **데스크톱**: Electron
- **스타일**: Tailwind CSS
- **AI**: Google Gemini API
- **빌드**: Electron Builder

## 🎯 기능

- 📄 파일 업로드 (Excel, CSV)
- 🌐 웹 크롤링
- 🧠 AI 데이터 처리
- 📊 데이터 관리 및 내보내기

## 📝 개발 명령어

```bash
# 개발 서버 + Electron 실행
npm run dev

# React만 빌드
npm run build:react

# Electron 앱 빌드
npm run build:electron

# 전체 빌드
npm run build
```

## 📂 프로젝트 구조

```
ai-data-processor-electron/
├── main.js                    # Electron 메인 프로세스
├── preload.js                 # 보안 프리로드
├── public/
│   └── index.html            # HTML 템플릿
├── src/
│   ├── index.js              # React 진입점
│   ├── index.css             # 전역 스타일
│   ├── App.jsx               # 메인 앱 컴포넌트
│   ├── components/           # React 컴포넌트
│   └── lib/                  # 유틸리티 함수
├── package.json
├── tailwind.config.js
└── postcss.config.js
```

## 🔧 트러블슈팅

### "모듈을 찾을 수 없음" 오류
```bash
rm -rf node_modules package-lock.json
npm install
```

### Electron 실행 오류
```bash
npm run build:react
npm run dev:electron
```

## 📄 라이선스

MIT

## 👤 작성자

Claude (AI Assistant)
