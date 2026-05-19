import React from 'react';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

/**
 * 개별 주식 카드 컴포넌트
 */
const StockCard = ({ stock, rank }) => {
  const getRecommendationColor = (recommendation) => {
    switch (recommendation) {
      case 'BUY':
        return 'bg-green-900 border-green-500 text-green-400';
      case 'HOLD':
        return 'bg-yellow-900 border-yellow-500 text-yellow-400';
      case 'AVOID':
        return 'bg-red-900 border-red-500 text-red-400';
      default:
        return 'bg-gray-700 border-gray-500 text-gray-400';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 p-5 hover:border-blue-500 transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/20">
      {/* 헤더 */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-full font-bold text-white">
            {rank}
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">{stock.ticker}</h3>
            <p className="text-sm text-gray-400">{stock.name}</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full border ${getRecommendationColor(stock.recommendation)} text-xs font-bold`}>
          {stock.recommendation}
        </div>
      </div>

      {/* 가격 정보 */}
      <div className="mb-4 pb-4 border-b border-gray-700">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white">${stock.price.toFixed(2)}</span>
          <span className={`flex items-center gap-1 text-sm font-medium ${stock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {stock.changePercent >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* AI 점수 */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">AI 종합 점수</span>
          <span className={`text-2xl font-bold ${getScoreColor(stock.aiScore.total)}`}>
            {stock.aiScore.total.toFixed(1)}
          </span>
        </div>
        <div className="flex gap-2 text-xs">
          <div className="flex-1 bg-gray-700 rounded p-2">
            <div className="text-gray-400 mb-1">기술적 (TA)</div>
            <div className={`font-bold ${getScoreColor(stock.aiScore.ta)}`}>{stock.aiScore.ta}</div>
          </div>
          <div className="flex-1 bg-gray-700 rounded p-2">
            <div className="text-gray-400 mb-1">기본적 (FA)</div>
            <div className={`font-bold ${getScoreColor(stock.aiScore.fa)}`}>{stock.aiScore.fa}</div>
          </div>
        </div>
      </div>

      {/* 미너비니 분석 */}
      <div className="mb-3">
        <div className="text-xs font-semibold text-blue-400 mb-1">📈 Minervini Analysis</div>
        <p className="text-sm text-gray-300">{stock.minerviniAnalysis}</p>
      </div>

      {/* 튜더 존스 분석 */}
      <div className="mb-4">
        <div className="text-xs font-semibold text-purple-400 mb-1">💼 Tudor Jones Analysis</div>
        <p className="text-sm text-gray-300">{stock.tudorJonesAnalysis}</p>
      </div>

      {/* 주요 강점 */}
      {stock.keyStrengths && stock.keyStrengths.length > 0 && (
        <div className="mb-3">
          <div className="text-xs font-semibold text-green-400 mb-1">✅ 주요 강점</div>
          <ul className="text-xs text-gray-300 space-y-1">
            {stock.keyStrengths.slice(0, 2).map((strength, idx) => (
              <li key={idx} className="flex items-start gap-1">
                <span className="text-green-400">•</span>
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 주요 리스크 */}
      {stock.keyRisks && stock.keyRisks.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-semibold text-red-400 mb-1 flex items-center gap-1">
            <AlertCircle size={12} />
            주요 리스크
          </div>
          <ul className="text-xs text-gray-300 space-y-1">
            {stock.keyRisks.slice(0, 2).map((risk, idx) => (
              <li key={idx} className="flex items-start gap-1">
                <span className="text-red-400">•</span>
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 핵심 지표 */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-gray-700 rounded p-2">
          <div className="text-gray-400">200MA 대비</div>
          <div className={`font-bold ${stock.priceVsMa200 >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {stock.priceVsMa200 >= 0 ? '+' : ''}{stock.priceVsMa200.toFixed(2)}%
          </div>
        </div>
        <div className="bg-gray-700 rounded p-2">
          <div className="text-gray-400">52주 고가 대비</div>
          <div className={`font-bold ${stock.priceVs52WeekHigh >= -15 ? 'text-green-400' : 'text-yellow-400'}`}>
            {stock.priceVs52WeekHigh.toFixed(2)}%
          </div>
        </div>
        <div className="bg-gray-700 rounded p-2">
          <div className="text-gray-400">EPS 성장률</div>
          <div className="font-bold text-blue-400">{stock.epsGrowth.toFixed(1)}%</div>
        </div>
        <div className="bg-gray-700 rounded p-2">
          <div className="text-gray-400">상대 강도</div>
          <div className={`font-bold ${stock.relativeStrength >= 70 ? 'text-green-400' : 'text-gray-400'}`}>
            {stock.relativeStrength}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockCard;
