import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";

export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface PredictionResponse {
  action: string;
  net_worth: number;
  btc_held: number;
  risk_metrics: {
    return: number;
    volatility: number;
    sharpe: number;
  };
  confidence: number;
  explanation: string;
  sharpe_ratio?: number;
  max_drawdown?: number;
  win_rate?: number;
}

export async function getPrediction(): Promise<PredictionResponse> {
  console.log("📡 Calling API:", `${API_BASE}/predict`);
  try {
    const res = await axios.post(`${API_BASE}/predict`, {});
    console.log("✅ API Response:", res.data);
    return res.data;
  } catch (error: any) {
    console.error("❌ API Error:", error.message);
    if (error.response) {
      console.error("Response data:", error.response.data);
      console.error("Response status:", error.response.status);
    }
    throw error;
  }
}

export async function getMarketData(): Promise<CandleData[]> {
  console.log("📡 Calling API:", `${API_BASE}/market-data`);
  try {
    const res = await axios.get(`${API_BASE}/market-data`);
    console.log("✅ Market data received:", res.data.length, "candles");
    return res.data;
  } catch (error: any) {
    console.error("❌ Market data error:", error.message);
    throw error;
  }
}
