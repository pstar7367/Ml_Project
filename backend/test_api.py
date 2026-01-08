import requests

url = "http://127.0.0.1:5000/predict"

data = {
    "text": "Your account has been compromised, click here"
}

response = requests.post(url, json=data)

print(response.json())
