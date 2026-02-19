import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

client = OpenAI(
    api_key=GROQ_API_KEY,
    base_url="https://api.groq.com/openai/v1",
)


def action_to_text(action: int) -> str:
    mapping = {
        0: "HOLD",
        1: "BUY",
        2: "SELL",
    }
    return mapping.get(action, "UNKNOWN")


def generate_explanation(
    action: int,
    rsi: float,
    returns: float,
    atr: float,
    ma7: float,
    ma30: float,
):
    """
    Generate natural-language explanation for RL decision.
    """

    action_text = action_to_text(action)

    prompt = f"""
You are a professional quantitative trading analyst.

An RL trading agent made the following decision:

Action: {action_text}

Market indicators:
- RSI: {rsi:.2f}
- Recent Return: {returns:.5f}
- ATR (volatility): {atr:.2f}
- MA7: {ma7:.2f}
- MA30: {ma30:.2f}

Explain clearly and briefly why this decision could make sense.
Focus on market reasoning and risk awareness.
"""

    try:
        response = client.responses.create(
            model=GROQ_MODEL,
            input=prompt,
        )

        return response.output_text.strip()

    except Exception as e:
        return f"Explanation error: {str(e)}"
