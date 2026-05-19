/**
 * Finnhub API 데이터 파이프라인
 * 실시간 거래량 스크리닝 및 과거 데이터 수집
 */

import axios from 'axios';

const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';
const RATE_LIMIT_DELAY = 1100; // API 레이트 리밋 방지 (분당 60회 = 1초당 1회)

// S&P 500 대형주 풀 (거래량이 많은 주요 종목)
const LARGE_CAP_POOL = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA', 'BRK.B', 'UNH', 'JNJ',
  'V', 'WMT', 'XOM', 'JPM', 'PG', 'MA', 'HD', 'CVX', 'LLY', 'ABBV',
  'MRK', 'KO', 'PEP', 'AVGO', 'COST', 'TMO', 'MCD', 'CSCO', 'ACN', 'ABT',
  'DHR', 'VZ', 'ADBE', 'NKE', 'CRM', 'TXN', 'NEE', 'CMCSA', 'WFC', 'DIS',
  'PM', 'UPS', 'BMY', 'ORCL', 'INTC', 'AMD', 'QCOM', 'HON', 'UNP', 'RTX'
];

/**
 * 딜레이 함수 (API 레이트 리밋 방지)
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 거래량 상위 종목 스크리닝
 * @param {string} apiKey - Finnhub API 키
 * @param {number} limit - 가져올 종목 수
 * @returns {Promise<Array>} - 거래량 기준 정렬된 종목 리스트
 */
export const fetchTopStocksByVolume = async (apiKey, limit = 50) => {
  if (!apiKey) {
    throw new Error('Finnhub API 키가 필요합니다.');
  }

  try {
    console.log(`거래량 상위 ${limit}개 종목 스크리닝 시작...`);
    
    const stocksWithVolume = [];
    
    // 배치 처리 (10개씩)
    for (let i = 0; i < Math.min(limit, LARGE_CAP_POOL.length); i += 10) {
      const batch = LARGE_CAP_POOL.slice(i, i + 10);
      
      const batchPromises = batch.map(async (ticker) => {
        try {
          const response = await axios.get(`${FINNHUB_BASE_URL}/quote`, {
            params: { symbol: ticker, token: apiKey }
          });
          
          const quote = response.data;
          
          if (quote.c && quote.c > 0) {
            return {
              ticker,
              price: quote.c,
              volume: quote.v || 0,
              change: quote.d || 0,
              changePercent: quote.dp || 0,
              high: quote.h,
              low: quote.l,
              open: quote.o,
              previousClose: quote.pc
            };
          }
          return null;
        } catch (error) {
          console.warn(`${ticker} 데이터 수집 실패:`, error.message);
          return null;
        }
      });
      
      const batchResults = await Promise.all(batchPromises);
      stocksWithVolume.push(...batchResults.filter(Boolean));
      
      // API 레이트 리밋 방지
      if (i + 10 < Math.min(limit, LARGE_CAP_POOL.length)) {
        await delay(RATE_LIMIT_DELAY);
      }
    }
    
    // 거래량 기준 정렬
    const sorted = stocksWithVolume.sort((a, b) => b.volume - a.volume);
    console.log(`${sorted.length}개 종목 스크리닝 완료`);
    
    return sorted.slice(0, limit);
  } catch (error) {
    console.error('거래량 스크리닝 오류:', error);
    throw new Error('거래량 데이터를 가져올 수 없습니다.');
  }
};

/**
 * 과거 일봉 데이터 수집 (OHLCV)
 * @param {string} ticker - 종목 티커
 * @param {string} apiKey - Finnhub API 키
 * @param {number} daysBack - 과거 며칠 데이터 (기본 730일 = 2년)
 * @returns {Promise<Array>} - 일봉 데이터 배열
 */
export const fetchHistoricalCandles = async (ticker, apiKey, daysBack = 730) => {
  if (!apiKey) {
    throw new Error('Finnhub API 키가 필요합니다. 설정에서 API 키를 입력해주세요.');
  }

  try {
    const endDate = Math.floor(Date.now() / 1000);
    const startDate = endDate - (daysBack * 24 * 60 * 60);

    console.log(`${ticker} 과거 ${daysBack}일 데이터 수집 중...`);
    console.log('Using Finnhub Key:', apiKey ? `${apiKey.substring(0, 8)}...` : 'Missing');

    const response = await axios.get(`${FINNHUB_BASE_URL}/stock/candle`, {
      params: {
        symbol: ticker,
        resolution: 'D', // 일봉
        from: startDate,
        to: endDate,
        token: apiKey
      },
      headers: {
        'X-Finnhub-Token': apiKey
      }
    });

    const data = response.data;

    if (data.s !== 'ok' || !data.c || data.c.length === 0) {
      throw new Error(`${ticker} 과거 데이터를 가져올 수 없습니다.`);
    }

    // OHLCV 형식으로 변환
    const candles = data.t.map((timestamp, index) => ({
      date: new Date(timestamp * 1000).toISOString().split('T')[0],
      timestamp: timestamp,
      open: data.o[index],
      high: data.h[index],
      low: data.l[index],
      close: data.c[index],
      volume: data.v[index]
    }));

    console.log(`${ticker} ${candles.length}개 일봉 데이터 수집 완료`);
    return candles;
  } catch (error) {
    console.error(`${ticker} 과거 데이터 수집 오류:`, error);
    throw error;
  }
};

/**
 * 이동평균선 계산
 * @param {Array} candles - 일봉 데이터 배열
 * @param {number} period - 이동평균 기간
 * @returns {Array} - 이동평균 값 배열
 */
export const calculateMA = (candles, period) => {
  const ma = [];
  
  for (let i = 0; i < candles.length; i++) {
    if (i < period - 1) {
      ma.push(null);
    } else {
      const sum = candles
        .slice(i - period + 1, i + 1)
        .reduce((acc, candle) => acc + candle.close, 0);
      ma.push(sum / period);
    }
  }
  
  return ma;
};

/**
 * 52주 최고가/최저가 계산
 * @param {Array} candles - 일봉 데이터 배열
 * @returns {Object} - { high52Week, low52Week }
 */
export const calculate52WeekHighLow = (candles) => {
  if (candles.length < 252) {
    // 252 거래일 = 약 1년
    const highs = candles.map(c => c.high);
    const lows = candles.map(c => c.low);
    return {
      high52Week: Math.max(...highs),
      low52Week: Math.min(...lows)
    };
  }
  
  const last252Days = candles.slice(-252);
  const highs = last252Days.map(c => c.high);
  const lows = last252Days.map(c => c.low);
  
  return {
    high52Week: Math.max(...highs),
    low52Week: Math.min(...lows)
  };
};

/**
 * 종목의 전체 기술적 지표 계산
 * @param {Array} candles - 일봉 데이터 배열
 * @returns {Object} - 계산된 지표들
 */
export const calculateTechnicalIndicators = (candles) => {
  const ma50 = calculateMA(candles, 50);
  const ma150 = calculateMA(candles, 150);
  const ma200 = calculateMA(candles, 200);
  const { high52Week, low52Week } = calculate52WeekHighLow(candles);
  
  const currentPrice = candles[candles.length - 1].close;
  const currentMA50 = ma50[ma50.length - 1];
  const currentMA150 = ma150[ma150.length - 1];
  const currentMA200 = ma200[ma200.length - 1];
  
  return {
    candles,
    ma50,
    ma150,
    ma200,
    high52Week,
    low52Week,
    currentPrice,
    currentMA50,
    currentMA150,
    currentMA200,
    priceVs52WeekHigh: ((currentPrice - high52Week) / high52Week) * 100,
    priceVsMa200: currentMA200 ? ((currentPrice - currentMA200) / currentMA200) * 100 : 0,
    isAbove200MA: currentPrice > currentMA200,
    isUptrend: currentMA50 > currentMA150 && currentMA150 > currentMA200
  };
};

/**
 * 종목 상세 데이터 수집 (스크리닝 + 기술적 지표)
 * @param {string} ticker - 종목 티커
 * @param {string} apiKey - Finnhub API 키
 * @returns {Promise<Object>} - 종목 상세 데이터
 */
export const fetchStockWithIndicators = async (ticker, apiKey) => {
  try {
    // 1. 현재 시세
    const quoteResponse = await axios.get(`${FINNHUB_BASE_URL}/quote`, {
      params: { symbol: ticker, token: apiKey }
    });
    const quote = quoteResponse.data;
    
    await delay(RATE_LIMIT_DELAY);
    
    // 2. 회사 프로필
    const profileResponse = await axios.get(`${FINNHUB_BASE_URL}/stock/profile2`, {
      params: { symbol: ticker, token: apiKey }
    });
    const profile = profileResponse.data;
    
    await delay(RATE_LIMIT_DELAY);
    
    // 3. 과거 데이터 및 지표 계산
    const candles = await fetchHistoricalCandles(ticker, apiKey, 730);
    const indicators = calculateTechnicalIndicators(candles);
    
    return {
      ticker,
      name: profile.name || ticker,
      price: quote.c,
      volume: quote.v || 0,
      change: quote.d || 0,
      changePercent: quote.dp || 0,
      marketCap: profile.marketCapitalization ? profile.marketCapitalization * 1000000 : 0,
      ...indicators
    };
  } catch (error) {
    console.error(`${ticker} 상세 데이터 수집 오류:`, error);
    throw error;
  }
};
