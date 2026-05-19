/**
 * AI 분석 엔진 - Gemini API를 활용한 주식 평가
 * 마크 미너비니와 폴 튜더 존스의 투자 철학을 기반으로 종목 분석
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Gemini API를 사용하여 주식 데이터 분석
 * @param {Array} stocksData - 분석할 주식 데이터 배열
 * @param {string} apiKey - Google Gemini API 키
 * @returns {Promise<Array>} - AI 분석 결과가 포함된 주식 데이터
 */
export const analyzeStocksWithAI = async (stocksData, apiKey) => {
  if (!apiKey) {
    throw new Error('Gemini API 키가 필요합니다.');
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // 프롬프트 생성
    const prompt = createAnalysisPrompt(stocksData);

    console.log('AI 분석 시작...');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // JSON 응답 파싱
    const analysisResults = parseAIResponse(text);

    // 원본 데이터와 AI 분석 결과 병합
    const enrichedStocks = mergeAnalysisResults(stocksData, analysisResults);

    // 종합 점수 기준으로 정렬
    return enrichedStocks.sort((a, b) => b.aiScore.total - a.aiScore.total);
  } catch (error) {
    console.error('AI 분석 중 오류 발생:', error);
    throw error;
  }
};

/**
 * 미너비니와 튜더 존스 철학을 반영한 분석 프롬프트 생성
 */
const createAnalysisPrompt = (stocksData) => {
  // 토큰 제한을 고려하여 필요한 데이터만 추출
  const simplifiedData = stocksData.map(stock => ({
    ticker: stock.ticker,
    name: stock.name,
    price: stock.price,
    ma50: stock.ma50,
    ma150: stock.ma150,
    ma200: stock.ma200,
    high52Week: stock.high52Week,
    priceVs52WeekHigh: stock.priceVs52WeekHigh,
    priceVsMa200: stock.priceVsMa200,
    epsGrowth: stock.epsGrowth,
    revenueGrowth: stock.revenueGrowth,
    relativeStrength: stock.relativeStrength,
    volume: stock.volume,
    volumeAvg: stock.volumeAvg
  }));

  return `당신은 세계적인 퀀트 트레이더이자 기술적 분석 전문가입니다. 
마크 미너비니(Mark Minervini)와 폴 튜더 존스(Paul Tudor Jones)의 투자 철학을 기반으로 주식을 평가해주세요.

## 평가 기준 (Mark Minervini SEPA 전략):
1. **추세 확인 (Trend Template):**
   - 주가가 150일/200일 이평선 위에 있는가? (필수)
   - 150일 이평선이 200일 이평선 위에 있는가?
   - 200일 이평선이 상승 추세인가?
   - 50일 이평선이 150일/200일 이평선 위에 있는가?
   - 현재가가 50일 이평선 위에 있는가?

2. **52주 신고가 근접도:**
   - 52주 신고가 대비 -25% 이내인가? (이상적으로는 -15% 이내)
   - 신고가 돌파 또는 근접 시 높은 점수

3. **상대 강도 (Relative Strength):**
   - RS 지표가 70 이상인가? (80 이상이면 매우 우수)

4. **실적 모멘텀:**
   - EPS 성장률이 25% 이상인가?
   - 매출 성장률이 지속적인가?

## 평가 기준 (Paul Tudor Jones 리스크 관리):
1. **200일 이평선 아래 주식은 철저히 배제** (매우 중요!)
2. **거래량 확인:** 평균 거래량 대비 증가 추세인가?
3. **추세의 강도:** 명확한 상승 추세가 있는가?

## 분석할 주식 데이터:
${JSON.stringify(simplifiedData, null, 2)}

## 응답 형식 (반드시 유효한 JSON으로만 응답):
각 종목에 대해 다음 형식으로 평가해주세요:

\`\`\`json
[
  {
    "ticker": "NVDA",
    "taScore": 85,
    "faScore": 90,
    "totalScore": 87.5,
    "recommendation": "BUY",
    "minerviniAnalysis": "150/200일 이평선 위, 52주 신고가 근처, RS 92로 매우 강함",
    "tudorJonesAnalysis": "200일 이평선 위 22.62%, 강한 상승 추세 확인",
    "keyStrengths": ["강력한 실적 모멘텀", "기술적 우위", "높은 상대강도"],
    "keyRisks": ["고평가 우려", "변동성"]
  }
]
\`\`\`

**중요:** 
- 200일 이평선 아래 주식은 totalScore를 50점 이하로 제한하고 recommendation을 "AVOID"로 설정
- recommendation은 "BUY", "HOLD", "AVOID" 중 하나
- taScore, faScore는 0-100점 척도
- totalScore는 (taScore * 0.6 + faScore * 0.4)로 계산
- 반드시 유효한 JSON 배열로만 응답하고, 추가 설명은 포함하지 마세요.`;
};

/**
 * AI 응답 파싱
 */
const parseAIResponse = (responseText) => {
  try {
    // JSON 코드 블록 추출
    const jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
    
    // 코드 블록 없이 직접 JSON인 경우
    return JSON.parse(responseText);
  } catch (error) {
    console.error('AI 응답 파싱 실패:', error);
    console.log('원본 응답:', responseText);
    throw new Error('AI 응답을 파싱할 수 없습니다.');
  }
};

/**
 * 원본 데이터와 AI 분석 결과 병합
 */
const mergeAnalysisResults = (stocksData, analysisResults) => {
  return stocksData.map(stock => {
    const analysis = analysisResults.find(a => a.ticker === stock.ticker);
    
    if (!analysis) {
      // AI 분석 결과가 없는 경우 기본값 설정
      return {
        ...stock,
        aiScore: {
          ta: 0,
          fa: 0,
          total: 0
        },
        recommendation: 'HOLD',
        minerviniAnalysis: '분석 데이터 없음',
        tudorJonesAnalysis: '분석 데이터 없음',
        keyStrengths: [],
        keyRisks: []
      };
    }

    return {
      ...stock,
      aiScore: {
        ta: analysis.taScore || 0,
        fa: analysis.faScore || 0,
        total: analysis.totalScore || 0
      },
      recommendation: analysis.recommendation || 'HOLD',
      minerviniAnalysis: analysis.minerviniAnalysis || '',
      tudorJonesAnalysis: analysis.tudorJonesAnalysis || '',
      keyStrengths: analysis.keyStrengths || [],
      keyRisks: analysis.keyRisks || []
    };
  });
};

/**
 * 배치 처리를 위한 주식 데이터 분할
 * (토큰 제한을 고려하여 한 번에 처리할 수 있는 종목 수 제한)
 */
export const analyzeStocksInBatches = async (stocksData, apiKey, batchSize = 25) => {
  const batches = [];
  for (let i = 0; i < stocksData.length; i += batchSize) {
    batches.push(stocksData.slice(i, i + batchSize));
  }

  const results = [];
  for (let i = 0; i < batches.length; i++) {
    console.log(`배치 ${i + 1}/${batches.length} 분석 중...`);
    const batchResult = await analyzeStocksWithAI(batches[i], apiKey);
    results.push(...batchResult);
    
    // API 레이트 리밋 방지를 위한 딜레이
    if (i < batches.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return results.sort((a, b) => b.aiScore.total - a.aiScore.total);
};
