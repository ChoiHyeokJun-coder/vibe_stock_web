# 🎯 AI Quant Stock Research Dashboard

**AI 기반 주식 리서치 및 퀀트 백테스팅 대시보드**

금융 데이터 API(Finnhub)와 Google Gemini AI를 결합하여, 실시간 거래량 상위 주식을 스캔하고 주식 대가들(Mark Minervini, Paul Tudor Jones)의 투자 철학에 맞춰 기술적/기본적 분석 및 백테스팅을 수행하는 모던 웹 애플리케이션입니다.

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 🌟 주요 기능

### 1. 📊 실시간 마켓 스크리닝
- **당일 거래량 상위 종목 추적**: Finnhub API를 통한 S&P 500 대형주 실시간 데이터 수집
- **기술적 지표 자동 계산**: 50/150/200일 이동평균선, 52주 최고가/최저가
- **거래량 기준 정렬**: 시장 관심도가 높은 종목 우선 표시

### 2. 🤖 AI 대가 철학 스코어링
- **Mark Minervini SEPA 전략**:
  - 추세 확인 (Trend Template): 주가가 주요 이평선 위에 위치
  - 52주 신고가 근접도: 신고가 대비 -25% 이내
  - 상대 강도 (RS): 70 이상 우선
  - 실적 모멘텀: EPS 및 매출 성장 가속화
  - 변동성 축소 패턴 (VCP): 돌파 전 변동성 감소

- **Paul Tudor Jones 리스크 관리**:
  - 200일 이평선 규칙: 200MA 아래 주식 철저히 배제
  - 추세 추종: 명확한 상승 추세에서만 진입
  - 손절 규율: 7-8% 손실 시 무조건 청산
  - 거시적 관점: 시장 전체 추세 고려

- **AI 종합 채점**: Google Gemini 2.5 Flash를 활용한 TA/FA 점수 및 매수/매도/관망 코멘트 생성

### 3. 📈 퀀트 백테스팅 엔진
- **전략 구현**:
  - **매수 조건**: 주가 > 200MA, 150MA > 200MA (정배열), 52주 고가 대비 -25% 이내
  - **매도 조건**: 
    - 손절매: -8% 하락 시 즉시 매도 (Minervini Rule)
    - 추세 이탈: 200MA 하향 돌파 시 매도 (Tudor Jones Rule)
  - **복리 재투자**: 매도 후 전체 자본 재투입

- **성과 지표**:
  - 총 수익률 (%)
  - 승률 (Win Rate)
  - 최대 낙폭 (MDD)
  - Profit Factor
  - 평균 보유 기간
  - 거래 내역 상세 분석

- **시각화**: Recharts를 활용한 자산 곡선(Equity Curve) 및 매매 시점 표시

### 4. 💼 포트폴리오 리스크 트래커 (개발 예정)
- 보유 종목 등록 및 실시간 손익 계산
- 대가 기법 기준 위험 종목 실시간 경고
- 손절선 도달 및 추세 이탈 알림

### 5. 🔐 로컬 크레덴셜 관리
- LocalStorage 기반 안전한 API 키 저장
- Google Gemini API Key
- Finnhub API Key

---

## 🛠 기술 스택

### Frontend
- **React 18.3**: 컴포넌트 기반 UI 프레임워크
- **Vite 6.0**: 초고속 빌드 도구
- **Tailwind CSS 3.4**: 유틸리티 우선 CSS 프레임워크
- **Lucide React**: 모던 아이콘 라이브러리

### Data & API
- **Axios 1.7**: HTTP 클라이언트
- **Finnhub API**: 실시간 주식 데이터
- **Google Gemini 2.5 Flash**: AI 분석 엔진

### Visualization
- **Recharts 2.15**: 반응형 차트 라이브러리

---

## 📦 설치 및 실행

### 1. 저장소 클론
\`\`\`bash
git clone https://github.com/ChoiHyeokJun-coder/vibe_stock_web.git
cd vibe_stock_web
\`\`\`

### 2. 의존성 설치
\`\`\`bash
npm install
\`\`\`

### 3. 개발 서버 실행
\`\`\`bash
npm run dev
\`\`\`

서버가 시작되면 브라우저에서 `http://localhost:5174` 로 접속하세요.

### 4. 프로덕션 빌드
\`\`\`bash
npm run build
npm run preview
\`\`\`

---

## 🔑 API 키 설정

### 필수 API 키

#### 1. Google Gemini API (필수)
- [Google AI Studio](https://aistudio.google.com/app/apikey)에서 무료 API 키 발급
- 앱 우측 상단 '설정' 버튼 클릭
- Gemini API Key 입력 및 저장

#### 2. Finnhub API (선택 - 실제 데이터용)
- [Finnhub](https://finnhub.io/register)에서 무료 계정 생성
- API 키 발급 (무료 티어: 분당 60회 호출)
- 앱 설정에서 Finnhub API Key 입력
- **참고**: API 키가 없으면 Mock 데이터로 작동

---

## 🚀 사용 방법

### 1. 실시간 스크리닝
1. 상단 탭에서 **'실시간 스크리닝'** 선택
2. '스캔 시작' 버튼 클릭
3. AI가 거래량 상위 50개 종목 분석 (1-2분 소요)
4. 결과 확인 및 '리포트 다운로드'로 Markdown 파일 저장

### 2. 백테스팅
1. 상단 탭에서 **'백테스팅'** 선택
2. 종목 티커 입력 (예: AAPL, TSLA, NVDA)
3. 초기 자본 및 테스트 기간 설정
4. '백테스트 실행' 버튼 클릭
5. 자산 곡선, 거래 통계, 성과 지표 확인

---

## 📁 프로젝트 구조

\`\`\`
vibe_stock_web/
├── src/
│   ├── components/          # React 컴포넌트
│   │   ├── BacktestingTab.jsx    # 백테스팅 화면
│   │   ├── ScreeningTab.jsx      # 스크리닝 화면
│   │   ├── SettingsModal.jsx     # API 키 설정 모달
│   │   └── StockCard.jsx         # 종목 카드
│   ├── services/            # API 및 데이터 서비스
│   │   ├── aiScoring.js          # Gemini AI 분석
│   │   ├── backtesting.js        # 백테스팅 로직 (레거시)
│   │   ├── finnhubAPI.js         # Finnhub API (레거시)
│   │   ├── finnhubData.js        # Finnhub 데이터 파이프라인
│   │   └── marketData.js         # 시장 데이터 수집
│   ├── utils/               # 유틸리티 함수
│   │   ├── backtester.js         # 백테스팅 엔진
│   │   └── reportGenerator.js    # 리포트 생성
│   ├── App.jsx              # 메인 앱
│   ├── main.jsx             # 엔트리 포인트
│   └── index.css            # 글로벌 스타일
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
\`\`\`

---

## 🎓 투자 방법론

### Mark Minervini SEPA (Specific Entry Point Analysis)
Mark Minervini의 SEPA 전략은 다음 핵심 요소를 중시합니다:

1. **추세 확인 (Trend Template)**
   - 주가가 150일/200일 이평선 위에 위치
   - 150일 이평선이 200일 이평선 위에 위치
   - 200일 이평선이 상승 추세
   - 50일 이평선이 150일/200일 이평선 위에 위치
   - 현재가가 50일 이평선 위에 위치

2. **52주 신고가 근접도**
   - 52주 신고가 대비 -25% 이내 (이상적으로는 -15% 이내)
   - 신고가 돌파 또는 근접 시 높은 점수

3. **상대 강도 (Relative Strength)**
   - RS 지표 70 이상 (80 이상이면 매우 우수)

4. **실적 모멘텀**
   - EPS 성장률 25% 이상
   - 매출 성장률 지속

5. **변동성 축소 패턴 (VCP)**
   - 돌파 전 변동성 감소 패턴

### Paul Tudor Jones Risk Management
Paul Tudor Jones의 리스크 관리 원칙:

1. **200일 이평선 규칙**
   - 200일 이평선 아래 주식은 매수 금지
   - 명확한 추세 전환 신호 대기

2. **추세 추종**
   - 명확한 상승 추세에서만 진입
   - 시장 전체의 방향성 고려

3. **손절 규율**
   - 7-8% 손실 시 무조건 청산
   - 감정 배제, 기계적 실행

4. **거시적 관점**
   - 시장 전체의 추세와 방향성 고려
   - 리스크 관리 최우선

---

## ⚠️ 면책 조항

본 애플리케이션은 AI 기반 분석 도구로 **참고용**이며, **투자 권유가 아닙니다**.

- 실제 투자 결정은 본인의 판단과 책임 하에 이루어져야 합니다.
- 전문가와 상담하시기 바랍니다.
- 과거 성과가 미래 수익을 보장하지 않습니다.
- 모든 투자에는 원금 손실의 위험이 있습니다.

---

## 🐛 알려진 이슈 및 해결 방법

### API 호출 제한 (403 Forbidden)
- **원인**: Finnhub API 키가 설정되지 않았거나 잘못됨
- **해결**: 설정에서 올바른 API 키 입력

### 백테스팅 데이터 부족 오류
- **원인**: 종목의 과거 데이터가 200일 미만
- **해결**: 상장 기간이 긴 종목 선택 (예: AAPL, MSFT)

### AI 분석 시간 초과
- **원인**: Gemini API 응답 지연 또는 네트워크 문제
- **해결**: 잠시 후 재시도 또는 분석 종목 수 감소

---

## 📝 향후 개발 계획

- [ ] 포트폴리오 리스크 트래커 구현
- [ ] 실시간 알림 기능
- [ ] 차트 모달 (기술적 분석 차트)
- [ ] 다크모드 테마
- [ ] 모바일 반응형 최적화
- [ ] 백테스팅 전략 커스터마이징
- [ ] 다중 종목 비교 분석
- [ ] 데이터 내보내기 (CSV, Excel)

---

## 📄 라이선스

MIT License

Copyright (c) 2026 Vibe Stock Web

---

## 🤝 기여

이슈 및 풀 리퀘스트를 환영합니다!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📧 문의

프로젝트 관련 문의: [GitHub Issues](https://github.com/ChoiHyeokJun-coder/vibe_stock_web/issues)

---

**Powered by Google Gemini AI & Finnhub**  
*Built with ❤️ using React + Vite + Tailwind CSS*
