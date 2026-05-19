/**
 * 금융 데이터 수집 서비스
 * Finnhub API를 사용하여 실제 주식 데이터 수집
 */

import { fetchTopStocksByVolume as fetchFromFinnhub } from './finnhubAPI';

// Mock 데이터 생성 함수 (API 키가 없을 때 사용)
export const getMockTopStocks = () => {
  const mockStocks = [
    {
      ticker: 'NVDA',
      name: 'NVIDIA Corporation',
      price: 485.32,
      volume: 52340000,
      change: 3.45,
      changePercent: 0.72,
      ma50: 465.20,
      ma150: 420.15,
      ma200: 395.80,
      high52Week: 502.66,
      low52Week: 108.13,
      marketCap: 1190000000000,
      peRatio: 68.5,
      epsGrowth: 125.3,
      revenueGrowth: 94.2,
      priceVs52WeekHigh: -3.45,
      priceVsMa200: 22.62,
      volumeAvg: 45200000,
      relativeStrength: 92
    },
    {
      ticker: 'TSLA',
      name: 'Tesla, Inc.',
      price: 242.84,
      volume: 98450000,
      change: -5.23,
      changePercent: -2.11,
      ma50: 255.40,
      ma150: 248.90,
      ma200: 235.60,
      high52Week: 299.29,
      low52Week: 138.80,
      marketCap: 772000000000,
      peRatio: 75.2,
      epsGrowth: 45.8,
      revenueGrowth: 37.2,
      priceVs52WeekHigh: -18.86,
      priceVsMa200: 3.07,
      volumeAvg: 85300000,
      relativeStrength: 68
    },
    {
      ticker: 'AAPL',
      name: 'Apple Inc.',
      price: 178.52,
      volume: 62340000,
      change: 1.85,
      changePercent: 1.05,
      ma50: 175.30,
      ma150: 172.80,
      ma200: 168.90,
      high52Week: 199.62,
      low52Week: 164.08,
      marketCap: 2750000000000,
      peRatio: 29.4,
      epsGrowth: 12.5,
      revenueGrowth: 8.6,
      priceVs52WeekHigh: -10.57,
      priceVsMa200: 5.70,
      volumeAvg: 58200000,
      relativeStrength: 75
    },
    {
      ticker: 'MSFT',
      name: 'Microsoft Corporation',
      price: 412.35,
      volume: 28450000,
      change: 2.15,
      changePercent: 0.52,
      ma50: 405.80,
      ma150: 395.20,
      ma200: 385.40,
      high52Week: 468.35,
      low52Week: 362.90,
      marketCap: 3070000000000,
      peRatio: 35.8,
      epsGrowth: 18.7,
      revenueGrowth: 15.3,
      priceVs52WeekHigh: -11.96,
      priceVsMa200: 6.99,
      volumeAvg: 25800000,
      relativeStrength: 78
    },
    {
      ticker: 'AMZN',
      name: 'Amazon.com, Inc.',
      price: 185.67,
      volume: 45230000,
      change: 3.42,
      changePercent: 1.88,
      ma50: 178.90,
      ma150: 172.40,
      ma200: 165.30,
      high52Week: 201.20,
      low52Week: 139.52,
      marketCap: 1920000000000,
      peRatio: 52.3,
      epsGrowth: 85.4,
      revenueGrowth: 12.6,
      priceVs52WeekHigh: -7.72,
      priceVsMa200: 12.32,
      volumeAvg: 42100000,
      relativeStrength: 82
    }
  ];

  return mockStocks;
};

// 실제 API 연동 함수
export const fetchTopStocksByVolume = async (limit = 50) => {
  // Finnhub API 키 확인
  const finnhubApiKey = localStorage.getItem('finnhub_api_key');
  
  if (finnhubApiKey) {
    try {
      console.log('Finnhub API로 실제 데이터 수집 중...');
      return await fetchFromFinnhub(finnhubApiKey, limit);
    } catch (error) {
      console.error('Finnhub API 오류, Mock 데이터 사용:', error);
      return getMockTopStocks();
    }
  } else {
    console.log('Finnhub API 키가 없습니다. Mock 데이터 사용 중...');
    return getMockTopStocks();
  }
};

// 개별 종목 상세 데이터 가져오기 (추후 구현)
export const fetchStockDetails = async (ticker) => {
  // TODO: 실제 API 연동
  console.log(`Fetching details for ${ticker}...`);
  return null;
};
