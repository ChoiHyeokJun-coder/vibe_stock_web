/**
 * 백테스팅 엔진
 * Mark Minervini & Paul Tudor Jones 전략 기반 매매 시뮬레이션
 */

import { fetchHistoricalData, calculateMovingAverage } from './finnhubAPI';

/**
 * 백테스팅 실행
 * @param {string} ticker - 종목 티커
 * @param {number} initialCapital - 초기 자본
 * @param {number} daysBack - 테스트 기간 (일)
 * @param {string} apiKey - Finnhub API 키
 * @returns {Promise<Object>} - 백테스팅 결과
 */
export const runBacktest = async (ticker, initialCapital, daysBack, apiKey) => {
  try {
    // 1. 과거 데이터 수집
    console.log(`${ticker} 백테스팅 시작: ${daysBack}일 데이터 수집 중...`);
    const historicalData = await fetchHistoricalData(ticker, apiKey, daysBack);

    if (historicalData.length < 200) {
      throw new Error('백테스팅을 위한 충분한 데이터가 없습니다 (최소 200일 필요).');
    }

    // 2. 이동평균선 계산
    const ma50 = calculateMovingAverage(historicalData, 50);
    const ma150 = calculateMovingAverage(historicalData, 150);
    const ma200 = calculateMovingAverage(historicalData, 200);

    // 3. 매매 시뮬레이션
    const trades = [];
    let position = null; // { entryDate, entryPrice, shares }
    let capital = initialCapital;
    let equity = initialCapital;
    const equityCurve = [];

    for (let i = 200; i < historicalData.length; i++) {
      const today = historicalData[i];
      const yesterday = historicalData[i - 1];
      
      const currentPrice = today.close;
      const currentMA50 = ma50[i];
      const currentMA150 = ma150[i];
      const currentMA200 = ma200[i];
      const prevMA200 = ma200[i - 1];

      // 포지션이 없을 때: 매수 신호 확인
      if (!position) {
        // 매수 조건: 주가가 200일 이평선을 상향 돌파 + 150일 이평선이 200일 이평선 위
        const crossAbove200MA = yesterday.close <= prevMA200 && currentPrice > currentMA200;
        const ma150Above200 = currentMA150 > currentMA200;
        const uptrend = currentMA50 > currentMA150 && currentMA150 > currentMA200;

        if (crossAbove200MA && ma150Above200 && uptrend) {
          // 전액 매수
          const shares = Math.floor(capital / currentPrice);
          if (shares > 0) {
            position = {
              entryDate: today.date,
              entryPrice: currentPrice,
              shares: shares
            };
            capital = capital - (shares * currentPrice);
            console.log(`매수: ${today.date} @ $${currentPrice.toFixed(2)} (${shares}주)`);
          }
        }
      }
      // 포지션이 있을 때: 매도 신호 확인
      else {
        const positionValue = position.shares * currentPrice;
        const returnPct = ((currentPrice - position.entryPrice) / position.entryPrice) * 100;

        // 매도 조건 1: 200일 이평선 하향 이탈 (Tudor Jones 규칙)
        const crossBelow200MA = yesterday.close >= prevMA200 && currentPrice < currentMA200;
        
        // 매도 조건 2: -8% 손절 (Minervini 리스크 관리)
        const stopLoss = returnPct <= -8;

        if (crossBelow200MA || stopLoss) {
          // 전량 매도
          capital = capital + positionValue;
          
          const trade = {
            entryDate: position.entryDate,
            entryPrice: position.entryPrice,
            exitDate: today.date,
            exitPrice: currentPrice,
            shares: position.shares,
            returnPct: returnPct,
            profit: (currentPrice - position.entryPrice) * position.shares,
            reason: stopLoss ? 'Stop Loss (-8%)' : '200MA Cross Below'
          };
          
          trades.push(trade);
          console.log(`매도: ${today.date} @ $${currentPrice.toFixed(2)} (수익률: ${returnPct.toFixed(2)}%)`);
          position = null;
        }
      }

      // 자산 곡선 기록
      equity = capital + (position ? position.shares * currentPrice : 0);
      equityCurve.push({
        date: today.date,
        equity: equity,
        price: currentPrice,
        ma200: currentMA200
      });
    }

    // 4. 마지막 포지션 정리 (아직 보유 중이면)
    if (position) {
      const lastDay = historicalData[historicalData.length - 1];
      const lastPrice = lastDay.close;
      const positionValue = position.shares * lastPrice;
      capital = capital + positionValue;
      
      const returnPct = ((lastPrice - position.entryPrice) / position.entryPrice) * 100;
      
      trades.push({
        entryDate: position.entryDate,
        entryPrice: position.entryPrice,
        exitDate: lastDay.date,
        exitPrice: lastPrice,
        shares: position.shares,
        returnPct: returnPct,
        profit: (lastPrice - position.entryPrice) * position.shares,
        reason: 'End of Period'
      });
    }

    // 5. 성과 지표 계산
    const finalCapital = capital;
    const totalReturn = ((finalCapital - initialCapital) / initialCapital) * 100;
    const winningTrades = trades.filter(t => t.returnPct > 0);
    const losingTrades = trades.filter(t => t.returnPct <= 0);
    const winRate = trades.length > 0 ? (winningTrades.length / trades.length) * 100 : 0;
    
    // 최대 낙폭 (MDD) 계산
    let maxEquity = initialCapital;
    let maxDrawdown = 0;
    
    equityCurve.forEach(point => {
      if (point.equity > maxEquity) {
        maxEquity = point.equity;
      }
      const drawdown = ((point.equity - maxEquity) / maxEquity) * 100;
      if (drawdown < maxDrawdown) {
        maxDrawdown = drawdown;
      }
    });

    return {
      ticker,
      initialCapital,
      finalCapital,
      totalReturn,
      totalTrades: trades.length,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      winRate,
      maxDrawdown,
      trades,
      equityCurve,
      avgWin: winningTrades.length > 0 
        ? winningTrades.reduce((sum, t) => sum + t.returnPct, 0) / winningTrades.length 
        : 0,
      avgLoss: losingTrades.length > 0 
        ? losingTrades.reduce((sum, t) => sum + t.returnPct, 0) / losingTrades.length 
        : 0
    };
  } catch (error) {
    console.error('백테스팅 오류:', error);
    throw error;
  }
};

/**
 * 백테스팅 결과 요약 텍스트 생성
 */
export const generateBacktestSummary = (result) => {
  return `
# 백테스팅 결과: ${result.ticker}

## 성과 요약
- 초기 자본: $${result.initialCapital.toLocaleString()}
- 최종 자본: $${result.finalCapital.toLocaleString()}
- 총 수익률: ${result.totalReturn.toFixed(2)}%
- 최대 낙폭 (MDD): ${result.maxDrawdown.toFixed(2)}%

## 거래 통계
- 총 거래 횟수: ${result.totalTrades}회
- 승리 거래: ${result.winningTrades}회
- 손실 거래: ${result.losingTrades}회
- 승률: ${result.winRate.toFixed(2)}%
- 평균 수익: ${result.avgWin.toFixed(2)}%
- 평균 손실: ${result.avgLoss.toFixed(2)}%

## 전략
- Mark Minervini SEPA + Paul Tudor Jones Risk Management
- 매수: 200일 이평선 상향 돌파 + 상승 추세 확인
- 매도: 200일 이평선 하향 이탈 또는 -8% 손절
  `;
};
