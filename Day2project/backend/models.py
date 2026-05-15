import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from imblearn.over_sampling import SMOTE
import joblib
import time
import os

class FraudSentinel:
    """
    HDFC Bank's AI Fraud Sentinel implementation.
    Hybrid Random Forest + SMOTE.
    """
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, max_depth=10, n_jobs=-1)
        self.smote = SMOTE(random_state=42)
        self.is_trained = False

    def train(self, df):
        print("Training Fraud Sentinel with SMOTE...")
        X = df.drop(['isFraud', 'TransactionID', 'ProductCD'], axis=1)
        y = df['isFraud']
        
        # SMOTE to correct the imbalance (0.17% fraud rate)
        X_resampled, y_resampled = self.smote.fit_resample(X, y)
        
        self.model.fit(X_resampled, y_resampled)
        self.is_trained = True
        joblib.dump(self.model, 'backend/fraud_model.pkl')
        print("Fraud Sentinel trained successfully.")

    def predict(self, data):
        if not self.is_trained:
            self.model = joblib.load('backend/fraud_model.pkl')
            self.is_trained = True
        
        start_time = time.time()
        # Rule-engine hybrid: If amount > 10000, flag immediately
        if data['TransactionAmt'] > 10000:
            latency = (time.time() - start_time) * 1000
            return {
                "is_fraud": 1,
                "latency_ms": latency,
                "confidence": 1.0,
                "rule_triggered": True,
                "rule_detail": "TransactionAmt > $10,000"
            }
            
        df_input = pd.DataFrame([data])
        prediction = self.model.predict(df_input)[0]
        proba = self.model.predict_proba(df_input)[0]
        confidence = proba[1] if prediction == 1 else proba[0]
        latency = (time.time() - start_time) * 1000
        
        return {
            "is_fraud": int(prediction),
            "latency_ms": latency,
            "confidence": float(confidence),
            "rule_triggered": False,
            "rule_detail": None
        }

class InstaOfferEngine:
    """
    ICICI Bank's InstaOffer engine implementation.
    K-Means clustering with PCA.
    """
    def __init__(self, n_clusters=5):
        self.pca = PCA(n_components=10)
        self.kmeans = KMeans(n_clusters=n_clusters, n_init=10)
        self.is_trained = False

    def train(self, df):
        print("Training InstaOffer Engine (PCA + K-Means)...")
        # Use behavioral features for clustering
        v_cols = [f'V{i}' for i in range(1, 251)]
        X = df[v_cols]
        
        # PCA for dimensionality reduction
        X_pca = self.pca.fit_transform(X)
        
        # K-Means clustering
        self.kmeans.fit(X_pca)
        self.is_trained = True
        joblib.dump(self.pca, 'backend/pca_model.pkl')
        joblib.dump(self.kmeans, 'backend/kmeans_model.pkl')
        print("InstaOffer Engine trained successfully.")

    def get_segment(self, behavioral_data):
        if not self.is_trained:
            self.pca = joblib.load('backend/pca_model.pkl')
            self.kmeans = joblib.load('backend/kmeans_model.pkl')
            self.is_trained = True
        
        X_pca = self.pca.transform(pd.DataFrame([behavioral_data]))
        cluster = self.kmeans.predict(X_pca)[0]
        
        return {
            "cluster": int(cluster),
            "pca_coords": [float(X_pca[0][0]), float(X_pca[0][1])]
        }

if __name__ == "__main__":
    from data_engine import generate_synthetic_data
    df = generate_synthetic_data(n_samples=5000)
    
    fraud_engine = FraudSentinel()
    fraud_engine.train(df)
    
    offer_engine = InstaOfferEngine()
    offer_engine.train(df)
