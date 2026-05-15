import pandas as pd
import lightgbm as lgb
from sklearn.model_selection import train_test_split
import joblib
import os

class LightGBMModel:
    def __init__(self):
        self.model = None

    def train(self, data_path='backend/data/loan_data.csv'):
        if not os.path.exists(data_path):
            print("Data not found. Please run data_engine.py first.")
            return

        df = pd.read_csv(data_path)
        X = df.drop('default', axis=1)
        y = df['default']

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        train_data = lgb.Dataset(X_train, label=y_train)
        valid_data = lgb.Dataset(X_test, label=y_test, reference=train_data)

        params = {
            'objective': 'binary',
            'metric': 'auc',
            'learning_rate': 0.05,
            'verbose': -1
        }

        self.model = lgb.train(
            params,
            train_data,
            num_boost_round=100,
            valid_sets=[valid_data],
        )

        joblib.dump(self.model, 'backend/lightgbm_pd_model.pkl')
        print("Model trained and saved to backend/lightgbm_pd_model.pkl")

    def predict_pd(self, features):
        """
        Predicts Probability of Default (PD).
        features: dict mapping feature names to values.
        """
        if self.model is None:
            if os.path.exists('backend/lightgbm_pd_model.pkl'):
                self.model = joblib.load('backend/lightgbm_pd_model.pkl')
            else:
                raise FileNotFoundError("Model not trained yet.")
        
        # Ensure order matches training data
        feature_order = ['age', 'income', 'loan_amount', 'cibil_score', 'employment_duration', 'dti']
        input_data = pd.DataFrame([features], columns=feature_order)
        
        pd_score = self.model.predict(input_data)[0]
        return pd_score

if __name__ == "__main__":
    from data_engine import generate_synthetic_data
    generate_synthetic_data()
    model = LightGBMModel()
    model.train()
