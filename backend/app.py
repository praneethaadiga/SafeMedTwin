from flask import Flask, request, jsonify
import pandas as pd
import joblib
import os
import numpy as np
import shap
from flask_cors import CORS
app = Flask(__name__)
CORS(app)
# -----------------------------
# Load model and feature columns
# -----------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MODEL_PATH = os.path.join(BASE_DIR, "models", "safemedtwin_model.pkl")
FEATURES_PATH = os.path.join(BASE_DIR, "models", "feature_columns.pkl")

model = joblib.load(MODEL_PATH)
feature_columns = joblib.load(FEATURES_PATH)

# Create SHAP explainer only once
explainer = shap.TreeExplainer(model)

# Friendly feature names
FEATURE_NAMES = {
    "age": "Age",
    "sex": "Sex",
    "cp": "Chest Pain Type",
    "trestbps": "Resting Blood Pressure",
    "chol": "Cholesterol",
    "fbs": "Fasting Blood Sugar",
    "restecg": "Resting ECG",
    "thalach": "Maximum Heart Rate",
    "exang": "Exercise Induced Angina",
    "oldpeak": "ST Depression",
    "slope": "Slope",
    "ca": "Major Vessels",
    "thal": "Thalassemia"
}


@app.route("/")
def home():
    return jsonify({"message": "SafeMedTwin API is running!"})


@app.route("/predict", methods=["POST"])
def predict():
    try:

        data = request.get_json()

        if data is None:
            return jsonify({"error": "No JSON data received"}), 400

        # Convert to DataFrame
        input_df = pd.DataFrame([data])

        # Arrange columns exactly like training
        input_df = input_df.reindex(columns=feature_columns, fill_value=0)

        # Prediction
        prediction = model.predict(input_df)[0]
        probability = model.predict_proba(input_df)[0][1]

        risk = "High Risk" if prediction == 1 else "Low Risk"

        # SHAP explanation
        explanation = explainer(input_df)

        shap_values = explanation.values[0, :, 1]

        feature_importance = np.abs(shap_values)

        top_indices = np.argsort(feature_importance)[::-1][:5]

        top_features = []

        for i in top_indices:

            feature = input_df.columns[i]

            top_features.append({
                "feature": FEATURE_NAMES.get(feature, feature),
                "value": float(input_df.iloc[0, i]),
                "impact": round(float(shap_values[i]), 4)
            })

        return jsonify({
            "prediction": int(prediction),
            "risk": risk,
            "probability": round(float(probability), 3),
            "top_factors": top_features
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)