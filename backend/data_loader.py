import yfinance as yf
import pandas as pd
from ta.momentum import RSIIndicator
from ta.volatility import AverageTrueRange


def fetch_btc_data(
    symbol="BTC-USD",
    period="2y",
    interval="1d",
    save_path="data/btc_data.csv",
):
    """
    Download BTC data and create technical indicators.
    """

    df = yf.download(symbol, period=period, interval=interval)
    
    # Flatten MultiIndex columns if present
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.get_level_values(0)

    df = df.dropna()

    # === Feature Engineering ===
    df["returns"] = df["Close"].pct_change()

    # RSI
    rsi = RSIIndicator(close=df["Close"], window=14)
    df["rsi"] = rsi.rsi()

    # Volatility (ATR)
    atr = AverageTrueRange(
        high=df["High"],
        low=df["Low"],
        close=df["Close"],
        window=14,
    )
    df["atr"] = atr.average_true_range()

    # Moving averages
    df["ma7"] = df["Close"].rolling(7).mean()
    df["ma30"] = df["Close"].rolling(30).mean()

    df = df.dropna()

    # Save
    df.to_csv(save_path)

    print(f"✅ Data saved to {save_path}")
    return df


if __name__ == "__main__":
    fetch_btc_data()
