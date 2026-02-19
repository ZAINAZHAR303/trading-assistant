🧠 Explainable RL Trading Assistant

A hybrid AI system that combines Reinforcement Learning for trading decisions with Large Language Models for human-readable financial reasoning.

🚀 Overview

The Explainable RL Trading Assistant is a research-oriented prototype that bridges the gap between autonomous trading agents and interpretable financial AI.

Traditional RL trading systems act as black boxes. This project augments a PPO-based trading agent with an LLM-powered reasoning layer that translates policy outputs into structured, human-understandable financial explanations.

The system demonstrates how decision intelligence and natural language reasoning can be integrated into a unified financial AI pipeline.

✨ Key Features

🤖 PPO Reinforcement Learning Agent trained on BTC time-series data

🧠 LLM Explainability Layer using Groq-hosted model

🕯️ Professional Candlestick Visualization (TradingView lightweight-charts)

🎯 Action Confidence Estimation from policy distribution

📊 Risk Metrics Dashboard (return, volatility, Sharpe)

💰 Portfolio Simulation Engine with transaction costs

🔄 Step-wise Interactive Simulation

📈 Trade Markers (Buy/Sell) aligned with market timeline

🧪 Research-oriented modular architecture

## 🖼️ System Preview

### 🔹 Main Dashboard

![Dashboard](./screenshots/dashboard.png)

---

### 🔹 Candlestick + Trade Markers

![Candles](./screenshots/candles.png)

---

### 🔹 Agent Decision Panel

![Decision](./screenshots/decision.png)

---

### 🔹 LLM Reasoning Output

![Reasoning](./screenshots/reasoning.png)

🏗️ Architecture
Market Data (BTC-USD)
        ↓
Feature Engineering (RSI, ATR, MA)
        ↓
Custom Gym Trading Environment
        ↓
PPO Agent (Stable-Baselines3)
        ↓
Policy Output (Buy/Sell/Hold)
        ↓
LLM Reasoning Layer (Groq)
        ↓
FastAPI Service
        ↓
Next.js Interactive Dashboard

🧪 Methodology
Reinforcement Learning

Algorithm: Proximal Policy Optimization (PPO)

Environment: Custom Gymnasium trading environment

Reward: return-based shaping

Market friction: 0.1% transaction cost

Observation window: sliding time-series features

Explainability Layer

The LLM receives structured market context:

RSI

returns

ATR (volatility)

moving averages

agent action

It generates financially grounded reasoning rather than generic text.

📊 Risk Metrics

The system tracks:

Mean return

Volatility

Sharpe ratio

Portfolio net worth

These provide quantitative evaluation of agent behavior.

🧰 Tech Stack

Backend

Python

FastAPI

Stable-Baselines3

Gymnasium

Pandas / NumPy

yfinance

Groq API (OpenAI-compatible)

Frontend

Next.js (App Router)

Tailwind CSS

Recharts

TradingView lightweight-charts

⚙️ Local Setup
1️⃣ Clone repo
git clone <your-repo>
cd trading-assistant

2️⃣ Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

pip install -r requirements.txt


Create .env:

GROQ_API_KEY=your_key_here
GROQ_MODEL=llama-3.3-70b-versatile


Run:

uvicorn main:app --reload

3️⃣ Frontend setup
cd frontend
npm install
npm run dev


Open:

http://localhost:3000

🎮 How to Use

Click Run Next Step

PPO agent evaluates latest market window

System outputs:

action (BUY/SELL/HOLD)

confidence

updated portfolio

LLM reasoning

Trade markers appear on the candlestick chart

🔬 Current Limitations

Trained on historical BTC only

No live trading integration

Single-asset environment

Limited training horizon (CPU constraints)

🚧 Future Work

Multi-asset portfolio RL

Online learning / streaming data

Risk-aware reward shaping

Uncertainty-aware explanations

Multi-agent comparison

Paper trading integration

Finetuned financial LLM

⚠️ Disclaimer

This project is for research and educational purposes only.
It does not constitute financial advice.

👤 Author

Zain Azhar
AI & Full Stack Developer