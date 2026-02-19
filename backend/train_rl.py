import os
import pandas as pd
from stable_baselines3 import PPO
from stable_baselines3.common.vec_env import DummyVecEnv
from stable_baselines3.common.monitor import Monitor

from envs.trading_env import TradingEnv


MODEL_PATH = "models/ppo_trader"


def make_env(df):
    def _init():
        env = TradingEnv(df)
        env = Monitor(env)
        return env

    return _init


def train():
    # ===============================
    # Load data
    # ===============================
    df = pd.read_csv("data/btc_data.csv")

    # ===============================
    # Create environment
    # ===============================
    env = DummyVecEnv([make_env(df)])

    # ===============================
    # Create PPO model
    # ===============================
    model = PPO(
        policy="MlpPolicy",
        env=env,
        verbose=1,
        learning_rate=3e-4,
        n_steps=2048,
        batch_size=64,
        gamma=0.99,
        gae_lambda=0.95,
        clip_range=0.2,
        ent_coef=0.0,
    )

    # ===============================
    # Train
    # ===============================
    print("🚀 Training PPO agent...")
    model.learn(total_timesteps=900_000)


    # ===============================
    # Save model
    # ===============================
    os.makedirs("models", exist_ok=True)
    model.save(MODEL_PATH)

    print(f"✅ Model saved to {MODEL_PATH}.zip")


if __name__ == "__main__":
    train()
