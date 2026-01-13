def analyze_text(text, dataset):
    """
    Analyze text and return:
    - risk_percent: 0–100
    - label: phishing level
    - matched_words: list of words contributing to risk
    """
    words = text.lower().split()
    total_risk = 0
    matched_words = []

    # Track "extremely risky" words for instant high risk
    extreme_risk_words = ["prize", "claim", "password", "otp", "click"]

    for word in words:
        if word in dataset:
            word_risk = dataset[word]["risk"]
            total_risk += word_risk
            if word_risk > 0:
                matched_words.append(word)
        # If it's an extreme phishing word, push risk to max
        if word in extreme_risk_words:
            total_risk = max(total_risk, 1.0)
            if word not in matched_words:
                matched_words.append(word)

    # Convert to percentage
    risk_percent = min(int(total_risk * 100), 100)

    # Determine label based on risk_percent
    if risk_percent < 20:
        label = "Likely Legitimate"
    elif risk_percent < 50:
        label = "Suspicious"
    elif risk_percent < 80:
        label = "High Risk"
    else:
        label = "Dangerous — Do Not Click"

    return risk_percent, label, matched_words
