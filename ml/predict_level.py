import argparse
import json
import os
import joblib
import numpy as np
import pandas as pd
import tensorflow as tf


def load_artifacts(artifacts_dir):
    model = tf.keras.models.load_model(os.path.join(artifacts_dir, "student_level_model.keras"))
    scaler = joblib.load(os.path.join(artifacts_dir, "scaler.pkl"))
    encoder = joblib.load(os.path.join(artifacts_dir, "label_encoder.pkl"))
    return model, scaler, encoder


def build_feature_row(payload):
    required = [
        "total_score",
        "accuracy",
        "avg_time_per_q",
        "confidence",
        "dsa_score",
        "os_score",
        "dbms_score",
        "oops_score",
    ]

    for key in required:
        if key not in payload:
            raise ValueError(f"Missing required field: {key}")

    row = {
        "total_score": float(payload["total_score"]),
        "accuracy": float(payload["accuracy"]),
        "avg_time_per_q": float(payload["avg_time_per_q"]),
        "confidence": float(payload["confidence"]),
        "dsa_score": float(payload["dsa_score"]),
        "os_score": float(payload["os_score"]),
        "dbms_score": float(payload["dbms_score"]),
        "oops_score": float(payload["oops_score"]),
    }

    row["speed_score"] = row["total_score"] / max(row["avg_time_per_q"], 1e-6)
    row["consistency"] = np.std([row["dsa_score"], row["os_score"], row["dbms_score"], row["oops_score"]])

    return pd.DataFrame([row])


def main():
    parser = argparse.ArgumentParser(description="Predict learner level from assessment summary")
    parser.add_argument("--artifacts", type=str, default="ml/artifacts")
    parser.add_argument("--json", type=str, required=True, help="JSON string payload")
    args = parser.parse_args()

    payload = json.loads(args.json)
    model, scaler, encoder = load_artifacts(args.artifacts)

    X = build_feature_row(payload)
    X_scaled = scaler.transform(X)
    probs = model.predict(X_scaled, verbose=0)[0]

    pred_idx = int(np.argmax(probs))
    pred_label = encoder.inverse_transform([pred_idx])[0]

    print(
        json.dumps(
            {
                "predicted_level": pred_label,
                "confidence": float(np.max(probs)),
                "class_probabilities": {
                    encoder.inverse_transform([i])[0]: float(probs[i]) for i in range(len(probs))
                },
            }
        )
    )


if __name__ == "__main__":
    main()
