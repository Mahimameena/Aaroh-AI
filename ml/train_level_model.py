import argparse
import os
import joblib
import numpy as np
import pandas as pd
import tensorflow as tf

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import classification_report, confusion_matrix
from tensorflow import keras
from tensorflow.keras import layers


RANDOM_SEED = 42
np.random.seed(RANDOM_SEED)
tf.random.set_seed(RANDOM_SEED)


def generate_student_dataset(n_samples=8000):
    """Generate synthetic but behavior-consistent assessment data."""
    rows = []

    for _ in range(n_samples):
        level = np.random.choice(["beginner", "intermediate", "advanced"], p=[0.45, 0.4, 0.15])

        if level == "beginner":
            total_score = np.random.randint(1, 7)  # out of 15
            avg_time_per_q = np.random.uniform(55, 120)
            confidence = np.random.randint(1, 3)
            dsa_score = np.random.randint(0, 3)
            os_score = np.random.randint(0, 3)
            dbms_score = np.random.randint(0, 3)
            oops_score = np.random.randint(0, 3)
        elif level == "intermediate":
            total_score = np.random.randint(6, 12)
            avg_time_per_q = np.random.uniform(30, 75)
            confidence = np.random.randint(2, 5)
            dsa_score = np.random.randint(1, 5)
            os_score = np.random.randint(1, 5)
            dbms_score = np.random.randint(1, 5)
            oops_score = np.random.randint(1, 5)
        else:
            total_score = np.random.randint(10, 16)
            avg_time_per_q = np.random.uniform(15, 50)
            confidence = np.random.randint(4, 6)
            dsa_score = np.random.randint(2, 5)
            os_score = np.random.randint(2, 5)
            dbms_score = np.random.randint(2, 5)
            oops_score = np.random.randint(2, 5)

        accuracy = total_score / 15.0
        speed_score = total_score / max(avg_time_per_q, 1e-6)
        consistency = np.std([dsa_score, os_score, dbms_score, oops_score])

        rows.append(
            {
                "total_score": total_score,
                "accuracy": accuracy,
                "avg_time_per_q": avg_time_per_q,
                "confidence": confidence,
                "dsa_score": dsa_score,
                "os_score": os_score,
                "dbms_score": dbms_score,
                "oops_score": oops_score,
                "speed_score": speed_score,
                "consistency": consistency,
                "level": level,
            }
        )

    return pd.DataFrame(rows)


def build_model(input_dim):
    model = keras.Sequential(
        [
            layers.Input(shape=(input_dim,)),
            layers.Dense(64, activation="relu"),
            layers.BatchNormalization(),
            layers.Dropout(0.25),
            layers.Dense(64, activation="relu"),
            layers.BatchNormalization(),
            layers.Dropout(0.2),
            layers.Dense(32, activation="relu"),
            layers.Dense(3, activation="softmax"),
        ]
    )

    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def main():
    parser = argparse.ArgumentParser(description="Train learner level classifier")
    parser.add_argument("--samples", type=int, default=8000)
    parser.add_argument("--epochs", type=int, default=35)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--out", type=str, default="ml/artifacts")
    args = parser.parse_args()

    os.makedirs(args.out, exist_ok=True)

    df = generate_student_dataset(args.samples)

    X = df.drop(columns=["level"])
    y = df["level"]

    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)
    y_one_hot = keras.utils.to_categorical(y_encoded)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled,
        y_one_hot,
        test_size=0.2,
        random_state=RANDOM_SEED,
        stratify=y_encoded,
    )

    model = build_model(X_train.shape[1])

    history = model.fit(
        X_train,
        y_train,
        validation_split=0.2,
        epochs=args.epochs,
        batch_size=args.batch_size,
        verbose=1,
    )

    y_pred_probs = model.predict(X_test, verbose=0)
    y_pred = np.argmax(y_pred_probs, axis=1)
    y_true = np.argmax(y_test, axis=1)

    print("\nClassification report:\n")
    print(classification_report(y_true, y_pred, target_names=label_encoder.classes_))

    print("\nConfusion matrix:\n")
    print(confusion_matrix(y_true, y_pred))

    model.save(os.path.join(args.out, "student_level_model.keras"))
    joblib.dump(scaler, os.path.join(args.out, "scaler.pkl"))
    joblib.dump(label_encoder, os.path.join(args.out, "label_encoder.pkl"))
    df.to_csv(os.path.join(args.out, "synthetic_students.csv"), index=False)

    final_train_acc = history.history["accuracy"][-1]
    final_val_acc = history.history["val_accuracy"][-1]
    print(f"\nTrain accuracy: {final_train_acc:.4f}")
    print(f"Validation accuracy: {final_val_acc:.4f}")
    print(f"\nArtifacts saved in: {args.out}")


if __name__ == "__main__":
    main()
