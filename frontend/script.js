console.log("JavaScript Loaded");

const form = document.getElementById("predictionForm");
const resultDiv = document.getElementById("result");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  console.log("Predict button clicked");

  // Collect input values
  const data = {
    age: Number(document.getElementById("age").value),
    sex: Number(document.getElementById("sex").value),
    cp: Number(document.getElementById("cp").value),
    trestbps: Number(document.getElementById("trestbps").value),
    chol: Number(document.getElementById("chol").value),
    fbs: Number(document.getElementById("fbs").value),
    restecg: Number(document.getElementById("restecg").value),
    thalach: Number(document.getElementById("thalach").value),
    exang: Number(document.getElementById("exang").value),
    oldpeak: Number(document.getElementById("oldpeak").value),
    slope: Number(document.getElementById("slope").value),
    ca: Number(document.getElementById("ca").value),
    thal: Number(document.getElementById("thal").value),
  };

  console.log("Sending Data:", data);

  resultDiv.style.display = "block";
  resultDiv.innerHTML = "<h3>Predicting...</h3>";

  try {
    const response = await fetch("http://127.0.0.1:5000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    console.log("Response Status:", response.status);

    const result = await response.json();

    console.log("Backend Response:", result);

    if (!response.ok) {
      throw new Error(result.error || "Prediction failed.");
    }

    // Set card color
    if (result.risk === "High Risk") {
      resultDiv.className = "high-risk";
    } else {
      resultDiv.className = "low-risk";
    }

    let html = `
            <div class="result-title">${result.risk}</div>

            <div class="probability">
                <b>Heart Disease Probability:</b>
                ${(result.probability * 100).toFixed(1)}%
            </div>

            <div class="progress">
                <div class="progress-bar"
                     style="width:${result.probability * 100}%">
                </div>
            </div>

            <div class="factor-title">
                Top Factors Affecting Prediction
            </div>

            <ul class="factor-list">
        `;

    result.top_factors.forEach((factor) => {
      html += `
                <li>
                    <span>${factor.feature}</span>
                    <span>Impact: ${factor.impact.toFixed(4)}</span>
                </li>
            `;
    });

    html += `
            </ul>

            <div class="recommendation">
                <h4>Recommendation</h4>
        `;

    if (result.risk === "High Risk") {
      html += `
                <p>
                    The prediction indicates a higher risk of heart disease.
                    Please consult a cardiologist, undergo further medical
                    evaluation, maintain a healthy diet, exercise regularly,
                    and follow your doctor's advice.
                </p>
            `;
    } else {
      html += `
                <p>
                    Your predicted risk is low. Continue maintaining a healthy
                    lifestyle through balanced nutrition, regular exercise,
                    adequate sleep, and routine health check-ups.
                </p>
            `;
    }

    html += `</div>`;

    resultDiv.innerHTML = html;
  } catch (error) {
    console.error("Error:", error);

    resultDiv.className = "";
    resultDiv.style.display = "block";
    resultDiv.innerHTML = `
            <h2 style="color:red;">Prediction Failed</h2>
            <p>${error.message}</p>
            <p>Open the browser console (F12) and Flask terminal for more details.</p>
        `;
  }
});
