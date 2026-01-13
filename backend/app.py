from flask import Flask, request, jsonify
from flask_cors import CORS
from trainer import load_dataset, auto_add_words, apply_feedback
from risk_engine import analyze_text

app = Flask(__name__)
CORS(app)

# Load dataset globally
dataset = load_dataset()


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json
    text = data.get("text", "").strip()

    if not text:
        return jsonify({"risk": 0, "label": "No text provided", "factors": []})

    # Add new words automatically to dataset
    auto_add_words(text, dataset)

    # Analyze message using risk_engine
    risk_score, label, matched_words = analyze_text(text, dataset)

    # Return matched words as "risk factors"
    return jsonify({
        "risk": int(risk_score),
        "label": label,
        "factors": matched_words  # this will show the exact words flagged
    })


@app.route("/feedback", methods=["POST"])
def feedback():
    data = request.json
    text = data.get("text", "").strip()
    label = data.get("label", "").strip().lower()

    if not text or label not in ["phishing", "legitimate"]:
        return jsonify({"message": "Invalid feedback"}), 400

    apply_feedback(text, dataset, label)
    return jsonify({"message": "Dataset updated successfully"})


@app.route("/retrain", methods=["POST"])
def retrain():
    global dataset
    dataset = load_dataset()
    return jsonify({"message": "Model retrained using updated dataset"})


if __name__ == "__main__":
    app.run(debug=True)
