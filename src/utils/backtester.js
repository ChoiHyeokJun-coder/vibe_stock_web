/**
 * 퀀트 백테스팅 시뮬레이션 엔진
 * Mark Minervini & Paul Tudor Jones 전략 구현
 */

import { calculateMA, calculate52WeekHighLow } from '../services/finnhubData';

/**
 * 백테스팅 실행
 * @param {Array} candles - 일봉 데이터 배열 (OHLCV)
 * @param {number} initialCapital - 초기 자본
 * @returns {Object} - 백테스팅 결과
 */
export const runBacktest = (candles, initialCapital = 10000) => {
  if (!candles || candles.length < 200) {
    throw new Error('백테스팅을 위한 충분한 데이터가 없습니다 (최소 200일 필요).');
  }

  // 이동평균선 계산
  const ma50 = calculateMA(candles, 50);
  const ma150 = calculateMA(candles, 150);
  const ma200 = calculateMA(candles, 200);

  // 백테스팅 변수 초기화
  let capital = initialCapital;
  let position = null; // { entryDate, entryPrice, shares, entryIndex }
  const trades = [];
  const equityCurve = [];

  // 200일 이후부터 시뮬레이션 시작 (MA200 계산 가능 시점)
  for (let i = 200; i < candles.length; i++) {
    const today = candles[i];
    const yesterday = candles[i - 1];
    
    const price = today.close;
    const currentMA50 = ma50[i];
    const currentMA150 = ma150[i];
    const currentMA200 = ma200[i];
    const prevMA200 = ma200[i - 1];

    // 52주 최고가 계산 (현재 시점 기준)
    const lookbackCandles = candles.slice(Math.max(0, i - 252), i + 1);
    const { high52Week } = calculate52WeekHighLow(lookbackCandles);
    const priceVs52WeekHigh = ((price - high52Week) / high52Week) * 100;

    // 포지션이 없을 때: 매수 신호 확인
    if (!position) {
      // 매수 조건:
      // 1. 주가 > 200MA
      // 2. 150MA > 200MA (정배열)
      // 3. 52주 최고가 대비 -25% 이내
      const isAbove200MA = price > currentMA200;
      const isUptrend = currentMA150 > currentMA200;
      const isNear52WeekHigh = priceVs52WeekHigh >= -25;

      if (isAbove200MA && isUptrend && isNear52WeekHigh) {
        // 전액 매수
        const shares = Math.floor(capital / price);
        
        if (shares > 0) {
          position = {
            entryDate: today.date,
            entryPrice: price,
            shares: shares,
            entryIndex: i
          };
          capital = capital - (shares * price);
          
          console.log(`[매수] ${today.date} @ $${price.toFixed(2)} (${shares}주)`);
        }
      }
    }
    // 포지션이 있을 때: 매도 신호 확인
    else {
      const positionValue = position.shares * price;
      const returnPct = ((price - position.entryPrice) / position.entryPrice) * 100;

      // 매도 조건 1: -8% 손절 (Minervini Rule)
      const stopLoss = returnPct <= -8;

      // 매도 조건 2: 200MA 하향 이탈 (Tudor Jones Rule)
      const crossBelow200MA = yesterday.close >= prevMA200 && price < currentMA200;

      if (stopLoss || crossBelow200MA) {
        // 전량 매도
        capital = capital + positionValue;
        
        const trade = {
          entryDate: position.entryDate,
          entryPrice: position.entryPrice,
          exitDate: today.date,
          exitPrice: price,
          shares: position.shares,
          returnPct: returnPct,
          profit: (price - position.entryPrice) * position.shares,
          holdingDays: i - position.entryIndex,
          reason: stopLoss ? 'Stop Loss (-8%)' : '200MA Cross Below'
        };
        
        trades.push(trade);
        console.log(`[매도] ${today.date} @ $${price.toFixed(2)} (수익률: ${returnPct.toFixed(2)}%, 사유: ${trade.reason})`);
        position = null;
      }
    }

    // 자산 곡선 기록
    const equity = capital + (position ? position.shares * price : 0);
    equityCurve.push({
      date: today.date,
      equity: equity,
      price: price,
      ma200: currentMA200,
      isBuy: position && position.entryIndex === i,
      isSell: trades.length > 0 && trades[trades.length - 1].exitDate === today.date && !position
    });
  }

  // 마지막 포지션 정리 (아직 보유 중이면)
  if (position) {
    const lastDay = candles[candles.length - 1];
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
      holdingDays: candles.length - 1 - position.entryIndex,
      reason: 'End of Period'
    });
  }

  // 성과 지표 계산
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

  // 평균 보유 기간
  const avgHoldingDays = trades.length > 0
    ? trades.reduce((sum, t) => sum + t.holdingDays, 0) / trades.length
    : 0;

  return {
    initialCapital,
    finalCapital,
    totalReturn,
    totalTrades: trades.length,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    winRate,
    maxDrawdown,
    avgHoldingDays,
    trades,
    equityCurve,
    avgWin: winningTrades.length > 0 
      ? winningTrades.reduce((sum, t) => sum + t.returnPct, 0) / winningTrades.length 
      : 0,
    avgLoss: losingTrades.length > 0 
      ? losingTrades.reduce((sum, t) => sum + t.returnPct, 0) / losingTrades.length 
      : 0,
    profitFactor: losingTrades.length > 0
      ? Math.abs(winningTrades.reduce((sum, t) => sum + t.profit, 0) / losingTrades.reduce((sum, t) => sum + t.profit, 0))
      : winningTrades.length > 0 ? Infinity : 0
  };
};

/**
 * 백테스팅 결과 요약 생성
 * @param {Object} result - 백테스팅 결과
 * @param {string} ticker - 종목 티커
 * @returns {string} - 요약 텍스트
 */
export const generateBacktestSummary = (result, ticker) => {
  const roi = result.totalReturn >= 0 ? `+${result.totalReturn.toFixed(2)}%` : `${result.totalReturn.toFixed(2)}%`;
  const profitColor = result.totalReturn >= 0 ? '🟢' : '🔴';
  
  return `
${profitColor} **${ticker} 백테스팅 결과**

**성과 요약**
- 초기 자본: $${result.initialCapital.toLocaleString()}
- 최종 자본: $${result.finalCapital.toLocaleString()}
- 총 수익률: ${roi}
- 최대 낙폭 (MDD): ${result.maxDrawdown.toFixed(2)}%

**거래 통계**
- 총 거래: ${result.totalTrades}회
- 승리: ${result.winningTrades}회 | 손실: ${result.losingTrades}회
- 승률: ${result.winRate.toFixed(1)}%
- 평균 수익: ${result.avgWin.toFixed(2)}% | 평균 손실: ${result.avgLoss.toFixed(2)}%
- 평균 보유 기간: ${result.avgHoldingDays.toFixed(0)}일
- Profit Factor: ${result.profitFactor === Infinity ? '∞' : result.profitFactor.toFixed(2)}

**전략**
- Mark Minervini SEPA + Paul Tudor Jones Risk Management
- 매수: 주가 > 200MA, 150MA > 200MA, 52주 고가 대비 -25% 이내
- 매도: 200MA 하향 이탈 또는 -8% 손절
  `;
};
