import React, { useState } from 'react';
import { Play, Loader2, TrendingUp, AlertTriangle, Download } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Scatter, ScatterChart, ZAxis } from 'recharts';
import { fetchHistoricalCandles } from '../services/finnhubData';
import { runBacktest, generateBacktestSummary } from '../utils/backtester';

/**
 * 백테스팅 탭 컴포넌트
 */
const BacktestingTab = () => {
  const [ticker, setTicker] = useState('AAPL');
  const [initialCapital, setInitialCapital] = useState(10000);
  const [testPeriod, setTestPeriod] = useState(730); // 2년
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleRunBacktest = async () => {
    const finnhubApiKey = localStorage.getItem('finnhub_api_key');
    
    if (!finnhubApiKey) {
      setError('Finnhub API 키가 필요합니다. 설정에서 API 키를 입력해주세요.');
      return;
    }

    if (!ticker.trim()) {
      setError('종목 티커를 입력해주세요.');
      return;
    }

    setIsRunning(true);
    setError('');
    setResult(null);

    try {
      // 1. 과거 데이터 수집
      console.log(`${ticker} 백테스팅 시작...`);
      const candles = await fetchHistoricalCandles(ticker.toUpperCase(), finnhubApiKey, testPeriod);
      
      // 2. 백테스팅 실행
      const backtestResult = runBacktest(candles, initialCapital);
      backtestResult.ticker = ticker.toUpperCase();
      
      setResult(backtestResult);
      console.log('백테스팅 완료:', backtestResult);
    } catch (err) {
      console.error('백테스팅 오류:', err);
      
      // API 레이트 리밋 에러 처리
      if (err.response && err.response.status === 429) {
        setError('API 호출 한도를 초과했습니다. 잠시 후 다시 시도해주세요.');
      } else if (err.message.includes('API')) {
        setError(`API 오류: ${err.message}`);
      } else {
        setError(err.message || '백테스팅 중 오류가 발생했습니다.');
      }
    } finally {
      setIsRunning(false);
    }
  };

  const handleDownloadReport = () => {
    if (!result) return;
    
    const summary = generateBacktestSummary(result);
    const blob = new Blob([summary], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backtest_${result.ticker}_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 입력 폼 */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <h2 className="text-xl font-bold text-white mb-4">백테스팅 설정</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              종목 티커
            </label>
            <input
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              placeholder="AAPL"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              초기 자본 ($)
            </label>
            <input
              type="number"
              value={initialCapital}
              onChange={(e) => setInitialCapital(Number(e.target.value))}
              min="1000"
              step="1000"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              테스트 기간
            </label>
            <select
              value={testPeriod}
              onChange={(e) => setTestPeriod(Number(e.target.value))}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={365}>1년</option>
              <option value={730}>2년</option>
              <option value={1095}>3년</option>
              <option value={1825}>5년</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleRunBacktest}
          disabled={isRunning}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          {isRunning ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              백테스팅 실행 중...
            </>
          ) : (
            <>
              <Play size={20} />
              백테스트 실행
            </>
          )}
        </button>

        {error && (
          <div className="mt-4 p-4 bg-red-900 bg-opacity-30 border border-red-500 rounded-lg flex items-start gap-2">
            <AlertTriangle className="text-red-400 flex-shrink-0" size={20} />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}
      </div>

      {/* 결과 표시 */}
      {result && (
        <>
          {/* 성과 요약 카드 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
              <div className="text-sm text-gray-400 mb-1">총 수익률</div>
              <div className={`text-3xl font-bold ${result.totalReturn >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {result.totalReturn >= 0 ? '+' : ''}{result.totalReturn.toFixed(2)}%
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
              <div className="text-sm text-gray-400 mb-1">최종 자본</div>
              <div className="text-3xl font-bold text-white">
                ${result.finalCapital.toLocaleString()}
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
              <div className="text-sm text-gray-400 mb-1">승률</div>
              <div className="text-3xl font-bold text-blue-400">
                {result.winRate.toFixed(1)}%
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
              <div className="text-sm text-gray-400 mb-1">최대 낙폭 (MDD)</div>
              <div className="text-3xl font-bold text-orange-400">
                {result.maxDrawdown.toFixed(2)}%
              </div>
            </div>
          </div>

          {/* 자산 곡선 차트 */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">자산 곡선 (Equity Curve)</h3>
              <button
                onClick={handleDownloadReport}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <Download size={16} />
                리포트 다운로드
              </button>
            </div>
            
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={result.equityCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  stroke="#9CA3AF"
                  tick={{ fill: '#9CA3AF' }}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return `${date.getMonth() + 1}/${date.getDate()}`;
                  }}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  tick={{ fill: '#9CA3AF' }}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#F3F4F6' }}
                  formatter={(value) => [`$${value.toLocaleString()}`, '']}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="equity" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  name="자산"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* 거래 통계 */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <h3 className="text-xl font-bold text-white mb-4">거래 통계</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{result.totalTrades}</div>
                <div className="text-sm text-gray-400">총 거래</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">{result.winningTrades}</div>
                <div className="text-sm text-gray-400">승리</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-400">{result.losingTrades}</div>
                <div className="text-sm text-gray-400">손실</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">{result.avgWin.toFixed(2)}%</div>
                <div className="text-sm text-gray-400">평균 수익</div>
              </div>
            </div>

            {/* 거래 내역 테이블 */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-2 px-3 text-gray-400 font-medium">진입일</th>
                    <th className="text-right py-2 px-3 text-gray-400 font-medium">진입가</th>
                    <th className="text-left py-2 px-3 text-gray-400 font-medium">청산일</th>
                    <th className="text-right py-2 px-3 text-gray-400 font-medium">청산가</th>
                    <th className="text-right py-2 px-3 text-gray-400 font-medium">수익률</th>
                    <th className="text-right py-2 px-3 text-gray-400 font-medium">손익</th>
                    <th className="text-left py-2 px-3 text-gray-400 font-medium">사유</th>
                  </tr>
                </thead>
                <tbody>
                  {result.trades.map((trade, idx) => (
                    <tr key={idx} className="border-b border-gray-700 hover:bg-gray-700">
                      <td className="py-2 px-3 text-gray-300">{trade.entryDate}</td>
                      <td className="py-2 px-3 text-right text-gray-300">${trade.entryPrice.toFixed(2)}</td>
                      <td className="py-2 px-3 text-gray-300">{trade.exitDate}</td>
                      <td className="py-2 px-3 text-right text-gray-300">${trade.exitPrice.toFixed(2)}</td>
                      <td className={`py-2 px-3 text-right font-medium ${trade.returnPct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {trade.returnPct >= 0 ? '+' : ''}{trade.returnPct.toFixed(2)}%
                      </td>
                      <td className={`py-2 px-3 text-right font-medium ${trade.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        ${trade.profit.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-gray-400 text-xs">{trade.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 전략 설명 */}
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <h3 className="text-xl font-bold text-white mb-4">전략 설명</h3>
            <div className="space-y-3 text-gray-300">
              <div>
                <strong className="text-blue-400">매수 조건:</strong>
                <ul className="list-disc list-inside ml-4 mt-1 text-sm">
                  <li>주가가 200일 이동평균선을 상향 돌파</li>
                  <li>150일 이평선이 200일 이평선 위에 위치 (상승 추세)</li>
                  <li>50일 &gt; 150일 &gt; 200일 이평선 정렬 확인</li>
                </ul>
              </div>
              <div>
                <strong className="text-red-400">매도 조건:</strong>
                <ul className="list-disc list-inside ml-4 mt-1 text-sm">
                  <li>주가가 200일 이평선을 하향 이탈 (Paul Tudor Jones 규칙)</li>
                  <li>매수가 대비 -8% 손절 (Mark Minervini 리스크 관리)</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 초기 상태 안내 */}
      {!result && !isRunning && !error && (
        <div className="text-center py-16">
          <TrendingUp className="mx-auto text-gray-600 mb-4" size={64} />
          <h3 className="text-xl font-bold text-gray-400 mb-2">백테스팅 준비 완료</h3>
          <p className="text-gray-500">
            종목과 기간을 설정하고 '백테스트 실행' 버튼을 눌러주세요
          </p>
        </div>
      )}
    </div>
  );
};

export default BacktestingTab;
