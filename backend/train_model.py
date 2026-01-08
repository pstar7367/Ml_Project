import pandas as pd
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
import os

# Make sure we are in backend folder
print("Current working directory:", os.getcwd())

# Load dataset
dataset_path = os.path.join("..", "dataset", "phishing.csv")
print("Dataset path:", dataset_path)

data = pd.read_csv(dataset_path)

X = data["text"]
y = data["label"]

# Convert text to numerical features
vectorizer = TfidfVectorizer(stop_words="english")
X_vectorized = vectorizer.fit_transform(X)

# Train model
model = MultinomialNB()
model.fit(X_vectorized, y)

# Save model & vectorizer in backend folder
joblib.dump(model, "phishing_model.pkl")
joblib.dump(vectorizer, "vectorizer.pkl")

print("✅ Model trained and saved successfully in backend folder")
print("Files in backend folder now:", os.listdir("."))