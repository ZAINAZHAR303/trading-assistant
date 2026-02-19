from explainer import generate_explanation

text = generate_explanation(
    action=1,
    rsi=28.5,
    returns=0.012,
    atr=1500,
    ma7=62000,
    ma30=61000,
)

print("\n=== LLM Explanation ===\n")
print(text)
