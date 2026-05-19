# 🎯 Vibe Stock Web - AI 주식 리서치 & 퀀트 백테스팅 플랫폼

Mark Minervini와 Paul Tudor Jones의 투자 철학을 기반으로 한 AI 주식 분석 및 퀀트 백테스팅 웹 애플리케이션

## 🌟 주요 기능

### 1. 📊 실시간 스크리닝
- **자동 시장 스캔**: Finnhub API를 통한 실시간 거래량 상위 종목 수집
- **AI 기반 분석**: Google Gemini AI를 활용한 기술적/기본적 분석
- **투자 전략 적용**: 
  - Mark Minervini SEPA (Specific Entry Point Analysis)
  - Paul Tudor Jones Risk Management
- **종합 랭킹**: AI 점수 기반 종목 순위 매기기
- **리포트 생성**: Markdown 형식의 상세 분석 리포트 다운로드

### 2. 📈 퀀트 백테스팅
- **과거 데이터 분석**: 최대 5년간의 일봉 데이터 기반 시뮬레이션
- **전략 구현**: 
  - 매수: 주가 > 200MA, 150MA > 200MA, 52주 고가 대비 -25% 이내
  - 매도: 200MA 하향 이탈 또는 -8% 손절
- **성과 지표**: 수익률, 승률, MDD, Profit Factor, 평균 보유 기간
- **차트 시각화**: Recharts를 활용한 자산 곡선(Equity Curve) 표시
- **거래 내역**: 모든 매매 기록 상세 분석

##  기술 스택

- **Frontend**: React 18, Vite 6
- **Styling**: Tailwind CSS 3
- **Icons**: Lucide React
- **Charts**: Recharts 2.15
- **HTTP Client**: Axios 1.7
- **AI**: Google Gemini 2.5 Flash API
- **Data**: Finnhub API (실시간 주식 데이터)

## 📦 설치 및 실행

### 1. 의존성 설치
\`\`\`bash
npm install
\`\`\`

### 2. 개발 서버 실행
\`\`\`bash
npm run dev
\`\`\`

### 3. 빌드
\`\`\`bash
npm run build
\`\`\`

## 🔑 API 키 설정

1. [Google AI Studio](https://aistudio.google.com/app/apikey)에서 무료 Gemini API 키 발급
2. 앱 우측 상단 '설정' 버튼 클릭
3. API 키 입력 및 저장

## 📊 투자 방법론

### Mark Minervini SEPA 전략
1. **추세 확인**: 주가가 50/150/200일 이평선 위에 위치
2. **52주 신고가 근접**: 신고가 대비 -25% 이내
3. **상대 강도**: RS 지표 70 이상
4. **실적 모멘텀**: EPS 및 매출 성장 가속화
5. **변동성 축소 패턴 (VCP)**: 돌파 전 변동성 감소

### Paul Tudor Jones 리스크 관리
1. **200일 이평선 규칙**: 200일 이평선 아래 주식 배제
2. **추세 추종**: 명확한 상승 추세에서만 진입
3. **손절 규율**: 7-8% 손실 시 청산
4. **거시적 관점**: 시장 전체 추세 고려

## 📁 프로젝트 구조

\`\`\`
MyStock/
├── src/
│   ├── components/
│   │   ├── SettingsModal.jsx    # API 키 설정 모달
│   │   └── StockCard.jsx         # 종목 카드 컴포넌트
│   ├── services/
│   │   ├── marketData.js         # 시장 데이터 수집
│   │   └── aiScoring.js          # AI 분석 엔진
│   ├── utils/
│   │   └── reportGenerator.js    # 리포트 생성
│   ├── App.jsx                   # 메인 앱
│   ├── main.jsx                  # 엔트리 포인트
│   └── index.css                 # 글로벌 스타일
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
\`\`\`

## 🚀 사용 방법

1. **API 키 설정**: 우측 상단 설정 버튼에서 Gemini API 키 입력
2. **스캔 시작**: '스캔 시작' 버튼 클릭하여 분석 실행
3. **결과 확인**: AI 랭킹 Top 50 종목 확인
4. **리포트 다운로드**: '리포트 다운로드' 버튼으로 Markdown 파일 저장

## ⚠️ 면책 조항

본 애플리케이션은 AI 기반 분석 도구로 참고용이며, 투자 권유가 아닙니다.  
실제 투자 결정은 본인의 판단과 책임 하에 이루어져야 하며, 전문가와 상담하시기 바랍니다.  
과거 성과가 미래 수익을 보장하지 않습니다.

## 📝 향후 개발 계획

- [ ] 실제 금융 API 연동 (Yahoo Finance, Alpha Vantage 등)
- [ ] 차트 시각화 추가
- [ ] 포트폴리오 관리 기능
- [ ] 백테스팅 기능
- [ ] 실시간 알림 기능

## 📄 라이선스

MIT License

---

**Powered by Google Gemini AI**  
*Built with React + Vite + Tailwind CSS*
