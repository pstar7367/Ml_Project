function checkPhishing() {
    const text = document.getElementById("textInput").value;
    const result = document.getElementById("result");
    const loading = document.getElementById("loading");

    if (!text) {
        result.textContent = "Please enter some text!";
        result.style.color = "orange";
        return;
    }

    // Show loading
    loading.style.display = "block";
    result.textContent = "";

    fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text })
    })
    .then(response => response.json())
    .then(data => {
        loading.style.display = "none";

        if (data.prediction === "phishing") {
            result.textContent = "⚠️ Phishing Detected!";
            result.style.color = "red";
        } else if (data.prediction === "legitimate") {
            result.textContent = "✅ Legitimate Message";
            result.style.color = "green";
        } else if (data.error) {
            result.textContent = data.error;
            result.style.color = "orange";
        }
    })
    .catch(error => {
        loading.style.display = "none";
        result.textContent = "Error connecting to server";
        result.style.color = "gray";
        console.error("Error:", error);
    });
}
