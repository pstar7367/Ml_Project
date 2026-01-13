import csv
import os

DATASET = "phishing_words.csv"


def load_dataset():
    words = {}

    if not os.path.exists(DATASET):
        with open(DATASET, "w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(["word", "risk_score", "count"])

    with open(DATASET, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            words[row["word"]] = {
                "risk": float(row["risk_score"]),
                "count": int(row["count"])
            }

    return words


def save_dataset(dataset):
    with open(DATASET, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["word", "risk_score", "count"])
        for word, data in dataset.items():
            writer.writerow([word, round(data["risk"], 2), data["count"]])


def auto_add_words(text, dataset):
    words = text.lower().split()

    for word in words:
        if word not in dataset:
            dataset[word] = {
                "risk": 0.05,   # small default risk
                "count": 1
            }
        else:
            dataset[word]["count"] += 1

    save_dataset(dataset)


def apply_feedback(text, dataset, label):
    words = text.lower().split()

    for word in words:
        if word not in dataset:
            dataset[word] = {"risk": 0.05, "count": 1}

        if label == "phishing":
            dataset[word]["risk"] = min(dataset[word]["risk"] + 0.1, 1.0)
        else:
            dataset[word]["risk"] = max(dataset[word]["risk"] - 0.1, 0.0)

    save_dataset(dataset)
