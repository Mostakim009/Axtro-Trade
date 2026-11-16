import { useState, useEffect, useRef } from 'react';
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Zap,
  Clock,
  Activity,
  Radio,
  CandlestickChart,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

type SignalType = 'BUY' | 'SELL';
type MarketType = 'Forex' | 'Binary';

interface Signal {
  id: number;
  type: SignalType;
  market: MarketType;
  pair: string;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  confidence: number;
  timeframe: string;
  timestamp: string;
  strategy: string;
}

const FOREX_PAIRS = [
  'EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'USD/CAD', 'EUR/GBP', 'USD/CHF', 'NZD/USD',
];
const BINARY_PAIRS = [
  'EUR/USD OTC', 'GBP/USD OTC', 'USD/JPY OTC', 'AUD/CAD OTC', 'EUR/GBP OTC', 'USD/CHF OTC',
];
const TIMEFRAMES = ['M1', 'M5', 'M15', 'M30', 'H1'];
const STRATEGIES = [
  'EMA Crossover', 'RSI Divergence', 'Breakout', 'Support/Resistance',
  'Trend Continuation', 'Reversal Pattern', 'Momentum Shift',
];

let signalCounter = 0;

function randomBetween(min: number, max: number, decimals = 4): number {
  const val = Math.random() * (max - min) + min;
  return parseFloat(val.toFixed(decimals));
}

function generateSignal(market: MarketType): Signal {
  const pairs = market === 'Forex' ? FOREX_PAIRS : BINARY_PAIRS;
  const pair = pairs[Math.floor(Math.random() * pairs.length)];
  const type: SignalType = Math.random() > 0.5 ? 'BUY' : 'SELL';
  const entry = randomBetween(1.0, 1.5, 4);
  const pip = market === 'Forex' ? 0.002 : 0.001;
  const slDist = pip * randomBetween(1, 3, 2);
  const tpDist = pip * randomBetween(1.5, 4, 2);

  return {
    id: ++signalCounter,
    type,
    market,
    pair,
    entry,
    stopLoss: type === 'BUY' ? entry - slDist : entry + slDist,
    takeProfit: type === 'BUY' ? entry + tpDist : entry - tpDist,
    confidence: Math.floor(randomBetween(65, 95, 0)),
    timeframe: TIMEFRAMES[Math.floor(Math.random() * TIMEFRAMES.length)],
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    strategy: STRATEGIES[Math.floor(Math.random() * STRATEGIES.length)],
  };
}

function ConfidenceRing({ value }: { value: number }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const isHigh = value >= 80;

  return (
    <div className="relative w-12 h-12 shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={radius} fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-800" />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={isHigh ? 'text-emerald-400' : 'text-amber-400'}
          style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-xs font-bold ${isHigh ? 'text-emerald-400' : 'text-amber-400'}`}>
          {value}
        </span>
      </div>
    </div>
  );
}

export default function SignalGenerator() {
  const [market, setMarket] = useState<MarketType>('Forex');
  const [signals, setSignals] = useState<Signal[]>([]);
  const [generating, setGenerating] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const autoRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const newSignal = generateSignal(market);
      setSignals((prev) => [newSignal, ...prev].slice(0, 8));
      setGenerating(false);
    }, 700);
  };

  useEffect(() => {
    if (autoMode) {
      autoRef.current = setInterval(() => {
        const newSignal = generateSignal(market);
        setSignals((prev) => [newSignal, ...prev].slice(0, 8));
      }, 5000);
    } else if (autoRef.current) {
      clearInterval(autoRef.current);
    }
    return () => {
      if (autoRef.current) clearInterval(autoRef.current);
    };
  }, [autoMode, market]);

  return (
    <div className="relative bg-gradient-to-b from-slate-900/80 to-slate-900/40 rounded-2xl border border-slate-800 overflow-hidden">
      {/* Decorative glow */}
      <div className="absolute -top-32 -right-32 w-64 h-64 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-64 h-64 rounded-full bg-cyan-500/5 blur-3xl pointer-events-none" />

      <div className="relative p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400/20 to-cyan-500/20 border border-emerald-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-emerald-400" fill="currentColor" />
              {autoMode && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-900 animate-pulse" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-white font-bold text-lg">Signal Generator</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                  VIP
                </span>
              </div>
              <p className="text-slate-400 text-xs flex items-center gap-1.5">
                <Radio className="w-3 h-3" />
                Live Forex & Binary trading signals
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/60 border border-slate-800">
            <span className={`w-2 h-2 rounded-full ${autoMode ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
            <span className="text-slate-400 text-xs font-medium">{autoMode ? 'Live' : 'Manual'}</span>
          </div>
        </div>

        {/* Market selector */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button
            onClick={() => setMarket('Forex')}
            className={`py-3 rounded-xl border transition-all font-medium text-sm flex items-center justify-center gap-2 ${
              market === 'Forex'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-lg shadow-emerald-500/10'
                : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <CandlestickChart className="w-4 h-4" />
            Forex
          </button>
          <button
            onClick={() => setMarket('Binary')}
            className={`py-3 rounded-xl border transition-all font-medium text-sm flex items-center justify-center gap-2 ${
              market === 'Binary'
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 shadow-lg shadow-cyan-500/10'
                : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <Activity className="w-4 h-4" />
            Binary
          </button>
        </div>

        {/* Generate button */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-50 relative overflow-hidden group"
          >
            <span className="absolute inset-0 bg-white/20 translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
            <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Analyzing Market...' : 'Generate Signal'}
          </button>
          <button
            onClick={() => setAutoMode(!autoMode)}
            className={`px-5 py-3.5 rounded-xl border font-medium text-sm transition-all flex items-center gap-2 ${
              autoMode
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <Radio className={`w-4 h-4 ${autoMode ? 'animate-pulse' : ''}`} />
            {autoMode ? 'Stop' : 'Auto'}
          </button>
        </div>

        {/* Signals list */}
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 -mr-1 scroll-smooth">
          {signals.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <div className="w-20 h-20 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-10 h-10 text-slate-600" />
              </div>
              <p className="text-sm font-medium text-slate-400">No signals yet</p>
              <p className="text-xs text-slate-600 mt-1">Click "Generate Signal" to get your first VIP signal</p>
            </div>
          ) : (
            signals.map((signal) => (
              <div
                key={signal.id}
                className={`rounded-xl border p-4 animate-in fade-in slide-in-from-top-3 duration-400 relative overflow-hidden ${
                  signal.type === 'BUY'
                    ? 'bg-gradient-to-r from-emerald-500/8 to-transparent border-emerald-500/20'
                    : 'bg-gradient-to-r from-red-500/8 to-transparent border-red-500/20'
                }`}
              >
                {/* Left accent bar */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 ${
                    signal.type === 'BUY' ? 'bg-emerald-400' : 'bg-red-400'
                  }`}
                />

                {/* Top row: pair + direction + confidence */}
                <div className="flex items-center justify-between mb-3 pl-1">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        signal.type === 'BUY'
                          ? 'bg-emerald-500/15 border border-emerald-500/20'
                          : 'bg-red-500/15 border border-red-500/20'
                      }`}
                    >
                      {signal.type === 'BUY' ? (
                        <ArrowUpRight className="w-5 h-5 text-emerald-400" strokeWidth={2.5} />
                      ) : (
                        <ArrowDownRight className="w-5 h-5 text-red-400" strokeWidth={2.5} />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold text-sm tracking-wide ${
                            signal.type === 'BUY' ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {signal.type}
                        </span>
                        <span className="text-white font-bold text-base">{signal.pair}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-xs mt-0.5">
                        <Clock className="w-3 h-3" />
                        {signal.timestamp} · {signal.timeframe}
                      </div>
                    </div>
                  </div>
                  <ConfidenceRing value={signal.confidence} />
                </div>

                {/* Strategy tag */}
                <div className="flex items-center gap-2 mb-3 pl-1">
                  <span className="px-2 py-0.5 rounded-md bg-slate-800/60 text-slate-400 text-[11px] font-medium">
                    {signal.strategy}
                  </span>
                  <span className="text-slate-600 text-[11px]">·</span>
                  <span className="text-slate-500 text-[11px] font-medium uppercase tracking-wider">
                    {signal.market}
                  </span>
                </div>

                {/* Data row */}
                {signal.market === 'Forex' ? (
                  <div className="grid grid-cols-3 gap-2 pl-1">
                    <div className="bg-slate-950/60 rounded-lg p-2.5 text-center border border-slate-800/60">
                      <div className="text-slate-500 text-[11px] font-medium">Entry</div>
                      <div className="text-white font-semibold text-sm font-mono mt-0.5">
                        {signal.entry.toFixed(4)}
                      </div>
                    </div>
                    <div className="bg-slate-950/60 rounded-lg p-2.5 text-center border border-slate-800/60">
                      <div className="text-slate-500 text-[11px] font-medium">Stop Loss</div>
                      <div className="text-red-400 font-semibold text-sm font-mono mt-0.5">
                        {signal.stopLoss.toFixed(4)}
                      </div>
                    </div>
                    <div className="bg-slate-950/60 rounded-lg p-2.5 text-center border border-slate-800/60">
                      <div className="text-slate-500 text-[11px] font-medium">Take Profit</div>
                      <div className="text-emerald-400 font-semibold text-sm font-mono mt-0.5">
                        {signal.takeProfit.toFixed(4)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm pl-1">
                    <span className="text-slate-400 text-xs">Direction:</span>
                    <span
                      className={`font-bold text-sm ${
                        signal.type === 'BUY' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {signal.type === 'BUY' ? 'CALL (Higher)' : 'PUT (Lower)'}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-500 text-xs">Expiry: {signal.timeframe}</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-center gap-2 mt-4 pt-4 border-t border-slate-800/60">
          <TrendingUp className="w-3.5 h-3.5 text-slate-600" />
          <p className="text-slate-600 text-xs">
            Signals are for educational purposes. Always do your own analysis.
          </p>
        </div>
      </div>
    </div>
  );
}
