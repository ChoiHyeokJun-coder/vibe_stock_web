import React from 'react';
import { Play, Download, Loader2, TrendingUp, AlertTriangle } from 'lucide-react';
import StockCard from './StockCard';
import { downloadMarkdownReport } from '../utils/reportGenerator';

/**
 * 실시간 스크리닝 탭 컴포넌트
 */
const ScreeningTab = ({ 
  isScanning, 
  scanProgress, 
  rankedStocks, 
  error, 
  onStartScan 
}) => {
  const handleDownloadReport = () => {
    if (rankedStocks.length === 0) {
      return;
    }
    downloadMarkdownReport(rankedStocks);
  };

  return (
    <div className="space-y-6">
      {/* 컨트롤 패널 */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h2 className="text-xl font-bold text-white mb-2">시장 스캔 & AI 분석</h2>
            <p className="text-sm text-gray-400">
              거래량 상위 50개 종목을 AI가 분석하여 투자 기회를 찾아드립니다
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onStartScan}
              disabled={isScanning}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors shadow-lg"
            >
              {isScanning ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  스캔 중...
                </>
              ) : (
                <>
                  <Play size={20} />
                  스캔 시작
                </>
              )}
            </button>
            {rankedStocks.length > 0 && (
              <button
                onClick={handleDownloadReport}
                className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors shadow-lg"
              >
                <Download size={20} />
                리포트 다운로드
              </button>
            )}
          </div>
        </div>

        {/* 진행 상태 */}
        {scanProgress && (
          <div className="mt-4 p-4 bg-blue-900 bg-opacity-30 border border-blue-500 rounded-lg">
            <p className="text-blue-400 text-center font-medium">{scanProgress}</p>
          </div>
        )}

        {/* 에러 메시지 */}
        {error && (
          <div className="mt-4 p-4 bg-red-900 bg-opacity-30 border border-red-500 rounded-lg flex items-start gap-2">
            <AlertTriangle className="text-red-400 flex-shrink-0" size={20} />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}
      </div>

      {/* 결과 표시 */}
      {rankedStocks.length > 0 && (
        <div>
          {/* 통계 요약 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
              <div className="text-sm text-gray-400 mb-1">총 분석 종목</div>
              <div className="text-3xl font-bold text-white">{rankedStocks.length}</div>
            </div>
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
              <div className="text-sm text-gray-400 mb-1">평균 AI 점수</div>
              <div className="text-3xl font-bold text-blue-400">
                {(rankedStocks.reduce((sum, s) => sum + s.aiScore.total, 0) / rankedStocks.length).toFixed(1)}
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
              <div className="text-sm text-gray-400 mb-1">BUY 추천</div>
              <div className="text-3xl font-bold text-green-400">
                {rankedStocks.filter(s => s.recommendation === 'BUY').length}개
              </div>
            </div>
          </div>

          {/* 종목 카드 그리드 */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-4">🏆 AI 랭킹 Top 50</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {rankedStocks.map((stock, index) => (
                <StockCard key={stock.ticker} stock={stock} rank={index + 1} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 초기 상태 안내 */}
      {!isScanning && rankedStocks.length === 0 && !error && (
        <div className="text-center py-16">
          <TrendingUp className="mx-auto text-gray-600 mb-4" size={64} />
          <h3 className="text-xl font-bold text-gray-400 mb-2">시작할 준비가 되었습니다</h3>
          <p className="text-gray-500">
            '스캔 시작' 버튼을 눌러 AI 주식 분석을 시작하세요
          </p>
        </div>
      )}
    </div>
  );
};

export default ScreeningTab;
