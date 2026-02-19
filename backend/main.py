import pandas as pd
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from stable_baselines3 import PPO

from envs.trading_env import TradingEnv
from explainer import generate_explanation, action_to_text

app = FastAPI(title="Explainable RL Trading API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Frontend origin
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods (GET, POST, OPTIONS, etc.)
    allow_headers=["*"],  # Allow all headers
)

# =====================================================
# Load data and model at startup
# =====================================================
print("🔄 Loading data and model...")

df = pd.read_csv("data/btc_data.csv")

env = TradingEnv(df)
model = PPO.load("models/ppo_trader")

print("✅ Model and data loaded")


# =====================================================
# Request schema
# =====================================================
class PredictRequest(BaseModel):
    step: int | None = None  # optional future use


# =====================================================
# Utility — risk metrics
# =====================================================
def compute_risk_metrics(net_worth_series):
    if len(net_worth_series) < 2:
        return {
            "return": 0,
            "volatility": 0,
            "sharpe": 0,
        }

    returns = np.diff(net_worth_series) / net_worth_series[:-1]

    avg_return = float(np.mean(returns))
    volatility = float(np.std(returns))

    sharpe = 0.0
    if volatility > 0:
        sharpe = float(avg_return / volatility)

    return {
        "return": avg_return,
        "volatility": volatility,
        "sharpe": sharpe,
    }


# =====================================================
# Prediction endpoint
# =====================================================
# =====================================================
# Market OHLC endpoint for candlestick
# =====================================================
@app.get("/market-data")
def market_data():
    sample = df.tail(200).copy()

    candles = []

    for i, row in sample.iterrows():
        candles.append(
            {
                "time": int(i),
                "open": float(row["Open"]),
                "high": float(row["High"]),
                "low": float(row["Low"]),
                "close": float(row["Close"]),
            }
        )

    return candles


@app.post("/predict")
def predict(req: PredictRequest):
    # Reset env for fresh simulation
    obs, _ = env.reset()

    # Get FIRST action for explanation (more varied)
    first_action, _ = model.predict(obs, deterministic=True)
    
    # Get action probabilities (confidence) for first action
    try:
        dist = model.policy.get_distribution(
            model.policy.obs_to_tensor(obs)[0]
        )
        probs = dist.distribution.probs.detach().cpu().numpy()[0]
        confidence = float(probs[int(first_action)])
    except Exception:
        confidence = 0.5

    net_worth_history = [env.net_worth]

    # Run a short rollout to get meaningful state
    for _ in range(20):
        action, state = model.predict(obs, deterministic=True)
        obs, reward, done, _, info = env.step(action)
        net_worth_history.append(info["net_worth"])

        if done:
            break

    # Latest market row for explanation
    row = df.iloc[env.current_step]

    explanation = generate_explanation(
        action=int(first_action),  # Use first action for explanation
        rsi=float(row["rsi"]),
        returns=float(row["returns"]),
        atr=float(row["atr"]),
        ma7=float(row["ma7"]),
        ma30=float(row["ma30"]),
    )

    risk = compute_risk_metrics(np.array(net_worth_history))

    # Log for debugging
    print(f"🎯 Action: {action_to_text(int(first_action))} (confidence: {confidence:.2%})")

    return {
        "action": action_to_text(int(first_action)),
        "net_worth": float(env.net_worth),
        "btc_held": float(env.btc_held),
        "risk_metrics": risk,
        "confidence": confidence,
        "explanation": explanation,
    }
