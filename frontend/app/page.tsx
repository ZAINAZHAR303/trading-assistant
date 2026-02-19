"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { getPrediction, getMarketData } from "@/lib/api";
import type { PredictionResponse, CandleData } from "@/lib/api";
import CandlestickChart from "@/components/CandlestickChart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

// ─── Ticker Component ────────────────────────────────────────────────────────
const TICKER_ITEMS = [
  { sym: "BTC/USD", val: "43,281.40", chg: "+2.14%" },
  { sym: "ETH/USD", val: "2,614.80", chg: "+1.87%" },
  { sym: "SPY", val: "527.33", chg: "-0.32%" },
  { sym: "NVDA", val: "875.40", chg: "+4.21%" },
  { sym: "TSLA", val: "174.60", chg: "-1.05%" },
  { sym: "GOLD", val: "2,038.50", chg: "+0.45%" },
  { sym: "DXY", val: "103.84", chg: "-0.18%" },
  { sym: "VIX", val: "13.94", chg: "+0.67%" },
];

function LiveTicker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="overflow-hidden py-2 bg-secondary border-y border-border">
      <div className="flex animate-ticker gap-12 w-max">
        {doubled.map((item, i) => {
          const isPos = item.chg.startsWith("+");
          return (
            <span key={i} className="flex items-center gap-2 mono text-xs whitespace-nowrap">
              <span className="text-muted-foreground">{item.sym}</span>
              <span className="text-foreground font-semibold">{item.val}</span>
              <span className={isPos ? "text-bull" : "text-bear"}>{item.chg}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ─── Live Indicator ──────────────────────────────────────────────────────────
function LiveBadge({ active }: { active: boolean }) {
  return (
    <span className="flex items-center gap-1.5 text-xs mono">
      <span
        className={`w-2 h-2 rounded-full ${active ? "bg-bull animate-pulse-dot" : "bg-muted-foreground"}`}
      />
      <span className={active ? "text-bull" : "text-muted-foreground"}>
        {active ? "LIVE" : "IDLE"}
      </span>
    </span>
  );
}

// ─── Action Badge ────────────────────────────────────────────────────────────
function ActionBadge({ action }: { action?: string }) {
  if (!action) {
    return (
      <div className="flex items-center justify-center h-24 w-full">
        <span className="text-5xl font-bold mono text-muted-foreground/40">—</span>
      </div>
    );
  }

  const cfg = {
    BUY: {
      bg: "bg-bull/10 border-bull/40",
      text: "gradient-text-bull",
      glow: "glow-bull",
      icon: "↑",
    },
    SELL: {
      bg: "bg-bear/10 border-bear/40",
      text: "gradient-text-bear",
      glow: "glow-bear",
      icon: "↓",
    },
    HOLD: {
      bg: "bg-hold/10 border-hold/40",
      text: "text-hold",
      glow: "",
      icon: "→",
    },
  }[action] ?? { bg: "", text: "", glow: "", icon: "" };

  return (
    <div
      className={`flex items-center justify-center gap-3 px-8 py-5 rounded-xl border ${cfg.bg} ${cfg.glow} animate-fade-in transition-all duration-500`}
    >
      <span className="text-4xl">{cfg.icon}</span>
      <span className={`text-5xl font-black mono tracking-tight ${cfg.text}`}>
        {action}
      </span>
    </div>
  );
}

// ─── Confidence Ring ─────────────────────────────────────────────────────────
function ConfidenceRing({ value }: { value: number }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  const color =
    value >= 75
      ? "hsl(142,76%,45%)"
      : value >= 55
      ? "hsl(185,100%,50%)"
      : "hsl(45,95%,55%)";

  return (
    <div className="relative flex items-center justify-center">
      <svg width="96" height="96" viewBox="0 0 96 96">
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke="hsl(220,20%,14%)"
          strokeWidth="6"
        />
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 48 48)"
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1), stroke 0.5s" }}
          filter={`drop-shadow(0 0 6px ${color})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="mono font-bold text-lg text-foreground">{value.toFixed(0)}%</span>
        <span className="mono text-[9px] text-muted-foreground uppercase tracking-wider">conf</span>
      </div>
    </div>
  );
}

// ─── Metric Card ─────────────────────────────────────────────────────────────
function MetricCard({
  title,
  value,
  suffix = "",
  prefix = "",
  positive,
  icon,
}: {
  title: string;
  value?: number;
  suffix?: string;
  prefix?: string;
  positive?: boolean;
  icon?: string;
}) {
  const colorClass =
    positive === undefined
      ? "text-number-color"
      : positive
      ? "text-bull"
      : "text-bear";

  return (
    <div className="trading-panel p-4 flex flex-col gap-2 hover:border-primary/30 transition-colors duration-300 group cursor-default">
      <div className="flex items-center gap-2 text-muted-foreground text-xs mono uppercase tracking-wider">
        {icon && <span>{icon}</span>}
        {title}
      </div>
      <div className={`mono font-bold text-xl ${colorClass} group-hover:drop-shadow-[0_0_8px_currentColor] transition-all duration-300`}>
        {value !== undefined ? `${prefix}${Number(value).toFixed(4)}${suffix}` : "—"}
      </div>
    </div>
  );
}

// ─── Stat Badge ───────────────────────────────────────────────────────────────
function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-3 rounded-lg bg-secondary border border-border">
      <span className="mono text-lg font-bold text-primary">{value}</span>
      <span className="text-xs text-muted-foreground uppercase tracking-wide">{label}</span>
    </div>
  );
}

// ─── Performance Tooltip ─────────────────────────────────────────────────────
function PerfTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const v = payload[0]?.value;
  return (
    <div className="trading-panel px-3 py-2 text-xs mono">
      <div className="text-muted-foreground">Step {payload[0]?.payload?.time}</div>
      <div className="text-primary font-bold">${v?.toFixed(2)}</div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Index() {
  const [data, setData] = useState<PredictionResponse | null>(null);
  const [history, setHistory] = useState<{ time: number; net_worth: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [candleData, setCandleData] = useState<CandleData[]>([]);
  const [markers, setMarkers] = useState<any[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [stepCount, setStepCount] = useState(0);
  const explanationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getMarketData().then(setCandleData).catch(console.error);
  }, []);

  const fetchPrediction = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getPrediction();
      setData(res);
      setStepCount((n) => n + 1);

      setHistory((prev) => [
        ...prev.slice(-80),
        { time: prev.length + 1, net_worth: res.net_worth },
      ]);

      if (candleData.length > 0) {
        const candle = candleData[Math.min(stepIndex, candleData.length - 1)];
        if (res.action === "BUY" || res.action === "SELL") {
          setMarkers((prev) => [
            ...prev,
            {
              time: candle.time,
              position: res.action === "BUY" ? "belowBar" : "aboveBar",
              color: res.action === "BUY" ? "hsl(142,76%,45%)" : "hsl(0,85%,55%)",
              shape: res.action === "BUY" ? "arrowUp" : "arrowDown",
              text: res.action,
            },
          ]);
        }
        setStepIndex((p) => p + 1);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [candleData, stepIndex]);

  const resetAll = () => {
    setHistory([]);
    setMarkers([]);
    setStepIndex(0);
    setStepCount(0);
    setData(null);
  };

  const confidencePct = data?.confidence ? data.confidence * 100 : 0;

  const netWorthChange =
    history.length >= 2
      ? history[history.length - 1].net_worth - history[0].net_worth
      : 0;
  const netWorthChangePct =
    history.length >= 2
      ? (netWorthChange / history[0].net_worth) * 100
      : 0;

  return (
    <div className="min-h-screen bg-background relative">
      {/* Grid background */}
      <div className="fixed inset-0 grid-bg opacity-30 pointer-events-none" />

      {/* Top nav */}
      <header className="relative border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-md bg-primary/20 border border-primary/40 flex items-center justify-center animate-border-pulse">
              <span className="text-primary text-sm font-bold">RL</span>
            </div>
            <div>
              <span className="font-bold text-foreground text-sm tracking-tight">TradingAgent</span>
              <span className="text-muted-foreground text-xs ml-1">/ PPO</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <LiveBadge active={loading} />
            <div className="h-4 w-px bg-border" />
            <span className="mono text-xs text-muted-foreground">
              Steps: <span className="text-primary">{stepCount}</span>
            </span>
            {data && (
              <>
                <div className="h-4 w-px bg-border" />
                <span className="mono text-xs">
                  <span className="text-muted-foreground">Net: </span>
                  <span className="text-primary font-semibold">${data.net_worth.toFixed(0)}</span>
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Ticker */}
      <LiveTicker />

      <main className="relative max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* ── Hero ── */}
        <section className="trading-panel-highlight relative overflow-hidden p-8 scanlines animate-slide-up">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-primary/3 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 rounded-full border border-primary/40 text-primary text-xs mono uppercase tracking-widest">
                  Research Prototype
                </span>
                <span className="px-2 py-0.5 rounded-full bg-bull/10 border border-bull/30 text-bull text-xs mono">
                  v2.1.0
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3">
                <span className="gradient-text">Explainable RL</span>
                <br />
                <span className="text-foreground">Trading Assistant</span>
              </h1>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xl">
                PPO reinforcement learning agent for automated trading decisions, paired with
                an LLM that translates policy outputs into human-readable financial reasoning.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <StatChip label="Model" value="PPO" />
              <StatChip label="Asset" value="BTC" />
              <StatChip label="Freq" value="1H" />
              <StatChip label="TxCost" value="0.1%" />
            </div>
          </div>
        </section>

        {/* ── Grid layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left col: Control + Decision */}
          <div className="lg:col-span-1 space-y-6">
            {/* Control Panel */}
            <div className="trading-panel p-5 space-y-4 animate-slide-up" style={{ animationDelay: "0.05s" }}>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 rounded-full bg-primary" />
                <h2 className="font-semibold text-sm tracking-tight uppercase text-muted-foreground">
                  Simulation Control
                </h2>
              </div>

              <button
                onClick={fetchPrediction}
                disabled={loading}
                className={`w-full relative overflow-hidden py-3.5 rounded-xl font-bold mono text-sm transition-all duration-300 ${
                  loading
                    ? "bg-secondary text-muted-foreground cursor-not-allowed"
                    : "bg-primary text-primary-foreground hover:shadow-lg hover:shadow-primary/30 hover:scale-[1.02] active:scale-[0.98]"
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3 h-3 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
                    Running Agent...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <span>▶</span> Run Next Step
                  </span>
                )}
              </button>

              <button
                onClick={resetAll}
                disabled={loading}
                className="w-full py-2.5 rounded-xl font-semibold mono text-xs border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground transition-all duration-200"
              >
                ↺ Reset Simulation
              </button>

              <p className="text-xs text-muted-foreground text-center">
                Each step executes the trained RL policy on the latest market window
              </p>
            </div>

            {/* Decision Panel */}
            <div className="trading-panel p-5 space-y-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 rounded-full bg-primary" />
                <h2 className="font-semibold text-sm tracking-tight uppercase text-muted-foreground">
                  Agent Decision
                </h2>
              </div>

              <ActionBadge action={data?.action} />

              {data && (
                <div className="flex items-center gap-4 animate-fade-in">
                  <ConfidenceRing value={confidencePct} />
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between text-xs mono">
                      <span className="text-muted-foreground">Confidence</span>
                      <span className="text-foreground">{confidencePct.toFixed(1)}%</span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
                        style={{ width: `${confidencePct}%`, boxShadow: "0 0 8px hsl(185,100%,50%)" }}
                      />
                    </div>
                    <div className="text-xs mono text-muted-foreground">
                      Net Worth: <span className="text-number-color font-bold">${data.net_worth.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Risk Metrics */}
            {data && (
              <div className="trading-panel p-5 space-y-3 animate-slide-up" style={{ animationDelay: "0.15s" }}>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-4 rounded-full bg-primary" />
                  <h2 className="font-semibold text-sm tracking-tight uppercase text-muted-foreground">
                    Risk Metrics
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <MetricCard
                    icon="⚡"
                    title="Sharpe Ratio"
                    value={data.sharpe_ratio}
                    positive={data.sharpe_ratio > 1}
                  />
                  <MetricCard
                    icon="📉"
                    title="Max Drawdown"
                    value={data.max_drawdown}
                    suffix="%"
                    positive={false}
                  />
                  <MetricCard
                    icon="🎯"
                    title="Win Rate"
                    value={data.win_rate}
                    positive={data.win_rate > 0.5}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right col: Charts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Candlestick */}
            <div className="trading-panel p-5 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-4 rounded-full bg-primary" />
                  <h2 className="font-semibold text-sm tracking-tight uppercase text-muted-foreground">
                    BTC/USD · 1H Candlestick
                  </h2>
                </div>
                <div className="flex items-center gap-3 text-xs mono text-muted-foreground">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-bull inline-block" /> Bull</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-bear inline-block" /> Bear</span>
                </div>
              </div>
              <CandlestickChart data={candleData} markers={markers} />
            </div>

            {/* Portfolio Performance */}
            <div className="trading-panel p-5 animate-slide-up" style={{ animationDelay: "0.15s" }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-4 rounded-full bg-primary" />
                  <h2 className="font-semibold text-sm tracking-tight uppercase text-muted-foreground">
                    Portfolio Net Worth
                  </h2>
                </div>
                {history.length >= 2 && (
                  <div className={`mono text-sm font-bold ${netWorthChange >= 0 ? "text-bull" : "text-bear"} animate-fade-in`}>
                    {netWorthChange >= 0 ? "+" : ""}{netWorthChange.toFixed(0)} ({netWorthChangePct.toFixed(2)}%)
                  </div>
                )}
              </div>

              {history.length === 0 ? (
                <div className="flex items-center justify-center h-48 text-muted-foreground text-sm mono">
                  Run the agent to see portfolio evolution
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={history} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="2 4" stroke="hsl(220,20%,14%)" />
                    <XAxis
                      dataKey="time"
                      tick={{ fill: "hsl(210,20%,40%)", fontSize: 10, fontFamily: "JetBrains Mono" }}
                      tickLine={false}
                      axisLine={{ stroke: "hsl(220,20%,16%)" }}
                    />
                    <YAxis
                      tick={{ fill: "hsl(210,20%,40%)", fontSize: 10, fontFamily: "JetBrains Mono" }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
                      width={52}
                    />
                    <Tooltip content={<PerfTooltip />} />
                    {history.length >= 2 && (
                      <ReferenceLine
                        y={history[0].net_worth}
                        stroke="hsl(220,20%,22%)"
                        strokeDasharray="4 4"
                      />
                    )}
                    <Line
                      type="monotone"
                      dataKey="net_worth"
                      stroke="hsl(185,100%,50%)"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: "hsl(185,100%,50%)", stroke: "hsl(185,100%,70%)", strokeWidth: 2 }}
                      style={{ filter: "drop-shadow(0 0 6px hsl(185,100%,50%))" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* LLM Explanation */}
            <div className="trading-panel p-5 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-4 rounded-full bg-primary" />
                  <h2 className="font-semibold text-sm tracking-tight uppercase text-muted-foreground">
                    Agent Reasoning · LLM
                  </h2>
                </div>
                {data?.explanation && (
                  <button
                    onClick={() => setExpanded((v) => !v)}
                    className="text-xs mono text-primary hover:text-primary/80 transition-colors border border-primary/30 px-2 py-1 rounded-md hover:bg-primary/5"
                  >
                    {expanded ? "Collapse ↑" : "Expand ↓"}
                  </button>
                )}
              </div>

              <div
                ref={explanationRef}
                className={`mono text-sm text-muted-foreground leading-relaxed transition-all duration-500 overflow-hidden ${
                  expanded ? "max-h-96" : "max-h-24"
                }`}
              >
                {data?.explanation ? (
                  <p className="animate-fade-in">{data.explanation}</p>
                ) : (
                  <p className="text-muted-foreground/50 italic">
                    Run the agent to generate LLM reasoning...
                  </p>
                )}
              </div>

              {data?.explanation && !expanded && (
                <div className="h-8 bg-gradient-to-t from-panel to-transparent -mt-8 relative pointer-events-none" />
              )}
            </div>
          </div>
        </div>

        {/* ── Educational Panel ── */}
        <section className="trading-panel p-6 animate-slide-up" style={{ animationDelay: "0.25s" }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-4 rounded-full bg-primary" />
            <h2 className="font-semibold text-sm tracking-tight uppercase text-muted-foreground">
              About this System
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { icon: "🤖", label: "PPO RL Agent", desc: "Proximal Policy Optimization for stable training" },
              { icon: "💰", label: "Transaction Costs", desc: "Realistic 0.1% fees included in reward function" },
              { icon: "🧠", label: "LLM Explainability", desc: "Human-readable reasoning from policy outputs" },
              { icon: "📊", label: "Risk Evaluation", desc: "Sharpe ratio, drawdown, and win rate tracking" },
              { icon: "🔬", label: "Research Grade", desc: "Built as an explainable financial AI prototype" },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-secondary rounded-xl p-4 border border-border hover:border-primary/30 hover:bg-secondary/80 transition-all duration-200 cursor-default group"
              >
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-200 inline-block">
                  {item.icon}
                </div>
                <div className="text-xs font-semibold text-foreground mb-1">{item.label}</div>
                <div className="text-xs text-muted-foreground leading-relaxed">{item.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-xs mono text-muted-foreground/40 pb-4">
          TradingAgent · PPO + LLM · Research Prototype · Not Financial Advice
        </footer>
      </main>
    </div>
  );
}
