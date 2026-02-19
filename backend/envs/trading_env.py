import gymnasium as gym
from gymnasium import spaces
import numpy as np
import pandas as pd


class TradingEnv(gym.Env):
    """
    Custom BTC trading environment for RL.

    Actions:
        0 = Hold
        1 = Buy
        2 = Sell
    """

    metadata = {"render.modes": ["human"]}

    def __init__(
        self,
        df: pd.DataFrame,
        initial_balance: float = 10000,
        transaction_cost: float = 0.001,
        window_size: int = 10,
    ):
        super().__init__()

        self.df = df.reset_index(drop=True)
        self.initial_balance = initial_balance
        self.transaction_cost = transaction_cost
        self.window_size = window_size

        # ===== Feature columns =====
        self.feature_columns = [
            "Close",
            "returns",
            "rsi",
            "atr",
            "ma7",
            "ma30",
        ]

        self.n_features = len(self.feature_columns)

        # ===== Action space =====
        self.action_space = spaces.Discrete(3)

        # ===== Observation space =====
        obs_shape = (window_size, self.n_features + 2)

        self.observation_space = spaces.Box(
            low=-np.inf,
            high=np.inf,
            shape=obs_shape,
            dtype=np.float32,
        )

        self._reset_portfolio()

    # ======================================================
    # PORTFOLIO RESET
    # ======================================================
    def _reset_portfolio(self):
        self.balance = self.initial_balance
        self.btc_held = 0.0
        self.net_worth = self.initial_balance
        self.prev_net_worth = self.initial_balance

    # ======================================================
    # RESET
    # ======================================================
    def reset(self, seed=None, options=None):
        super().reset(seed=seed)

        self.current_step = self.window_size
        self._reset_portfolio()

        return self._get_observation(), {}

    # ======================================================
    # OBSERVATION
    # ======================================================
    def _get_observation(self):
        frame = self.df.loc[
            self.current_step - self.window_size : self.current_step - 1,
            self.feature_columns,
        ].values

        # Normalize portfolio info
        balance_norm = self.balance / self.initial_balance
        btc_norm = self.btc_held

        portfolio_features = np.tile(
            np.array([balance_norm, btc_norm]),
            (self.window_size, 1),
        )

        obs = np.hstack((frame, portfolio_features))
        return obs.astype(np.float32)

    # ======================================================
    # STEP
    # ======================================================
    def step(self, action):
        done = False

        current_price = self.df.loc[self.current_step, "Close"]

        # Save previous worth
        self.prev_net_worth = self.net_worth

        # ================= BUY =================
        if action == 1:
            if self.balance > 0:
                btc_bought = (self.balance * (1 - self.transaction_cost)) / current_price
                self.btc_held += btc_bought
                self.balance = 0

        # ================= SELL =================
        elif action == 2:
            if self.btc_held > 0:
                self.balance += (
                    self.btc_held * current_price * (1 - self.transaction_cost)
                )
                self.btc_held = 0

        # ================= UPDATE NET WORTH =================
        self.net_worth = self.balance + self.btc_held * current_price

        # ================= REWARD =================
        # ================= REWARD =================
        if self.prev_net_worth > 0:
            reward = (self.net_worth / self.prev_net_worth) - 1
        else:
            reward = 0.0

# Optional small penalty for over-trading
        reward -= 0.0001 * abs(action - 0)


        # Move step
        self.current_step += 1

        if self.current_step >= len(self.df) - 1:
            done = True

        obs = self._get_observation()

        info = {
            "net_worth": self.net_worth,
            "balance": self.balance,
            "btc_held": self.btc_held,
        }

        return obs, reward, done, False, info

    # ======================================================
    # RENDER
    # ======================================================
    def render(self):
        print(
            f"Step: {self.current_step} | "
            f"Net Worth: {self.net_worth:.2f} | "
            f"BTC Held: {self.btc_held:.6f}"
        )
