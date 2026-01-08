from flask import Flask, request, jsonify
import joblib
from flask_cors import CORS  # Needed to connect frontend to backend

app = Flask(__name__)
CORS(app)  # Enable cross-origin requests from frontend

# Load the trained ML model and vectorizer
model = joblib.load("phishing_model.pkl")
vectorizer = joblib.load("vectorizer.pkl")

@app.route("/")
def home():
    return "Phishing Detection API is running"

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()  # Get JSON data from frontend
    text = data.get("text")    # Extract the text to analyze

    if not text:
        return jsonify({"error": "No text provided"}), 400

    # Convert text to numerical features
    text_vectorized = vectorizer.transform([text])
    # Make prediction
    prediction = model.predict(text_vectorized)[0]

    # Send prediction back to frontend
    return jsonify({"prediction": prediction})

if __name__ == "__main__":
    app.run(debug=True)
