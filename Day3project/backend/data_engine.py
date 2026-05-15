import pandas as pd
import numpy as np
import os

def generate_synthetic_data(n_samples=5000):
    """
    Generates synthetic loan application data.
    Features:
    - age: 18 to 65
    - income: 200,000 to 3,000,000 INR
    - loan_amount: 50,000 to 2,000,000 INR
    - cibil_score: 300 to 900
    - employment_duration: 0 to 20 years
    - dti (Debt-to-Income): 10% to 70%
    """
    np.random.seed(42)
    
    age = np.random.randint(18, 65, n_samples)
    income = np.random.randint(200000, 3000000, n_samples)
    loan_amount = np.random.randint(50000, 2000000, n_samples)
    cibil_score = np.random.randint(300, 900, n_samples)
    employment_duration = np.random.randint(0, 20, n_samples)
    dti = np.random.uniform(0.1, 0.7, n_samples)
    
    # Simple logic for Probability of Default (PD) to create target variable 'default'
    # Base risk
    risk_score = (900 - cibil_score) * 0.5 + (dti * 1000) * 0.3 + (loan_amount / income) * 200 - (employment_duration * 10)
    
    # Normalize roughly between 0 and 1
    risk_score = (risk_score - risk_score.min()) / (risk_score.max() - risk_score.min())
    
    # Target variable (1 = Default, 0 = No Default)
    # Let's say ~10% default rate
    threshold = np.percentile(risk_score, 90)
    default = (risk_score >= threshold).astype(int)
    
    df = pd.DataFrame({
        'age': age,
        'income': income,
        'loan_amount': loan_amount,
        'cibil_score': cibil_score,
        'employment_duration': employment_duration,
        'dti': dti,
        'default': default
    })
    
    os.makedirs('backend/data', exist_ok=True)
    df.to_csv('backend/data/loan_data.csv', index=False)
    print(f"Generated {n_samples} samples. Default rate: {df['default'].mean()*100:.2f}%")
    return df

if __name__ == "__main__":
    generate_synthetic_data()
