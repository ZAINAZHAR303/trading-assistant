import pandas as pd
from envs.trading_env import TradingEnv

df = pd.read_csv("data/btc_data.csv")

env = TradingEnv(df)

obs, _ = env.reset()

for _ in range(5):
    action = env.action_space.sample()
    obs, reward, done, _, info = env.step(action)
    env.render()

print("✅ Environment test complete")
