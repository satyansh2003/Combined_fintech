import pandas as pd
import numpy as np

def generate_synthetic_data(n_samples=10000):
    """
    Generates synthetic transaction data mimicking the IEEE-CIS Fraud dataset.
    - 250+ behavioral features (V1-V250)
    - Transaction amount, card details, etc.
    - Fraud rate: ~0.17% (as per the use case)
    """
    np.random.seed(42)
    
    # Generate 250 behavioral features (V-features)
    v_features = np.random.normal(0, 1, (n_samples, 250))
    v_cols = [f'V{i}' for i in range(1, 251)]
    
    # Transaction specific features
    data = {
        'TransactionID': range(1000000, 1000000 + n_samples),
        'TransactionAmt': np.random.lognormal(mean=4, sigma=1, size=n_samples),
        'ProductCD': np.random.choice(['W', 'H', 'C', 'S', 'R'], n_samples),
        'card1': np.random.randint(1000, 15000, n_samples),
        'card2': np.random.randint(100, 600, n_samples),
        'dist1': np.random.exponential(scale=100, size=n_samples),
    }
    
    df = pd.DataFrame(data)
    df_v = pd.DataFrame(v_features, columns=v_cols)
    df = pd.concat([df, df_v], axis=1)
    
    # Target variable (isFraud) - 0.17% fraud rate
    fraud_indices = np.random.choice(n_samples, int(n_samples * 0.0017), replace=False)
    df['isFraud'] = 0
    df.loc[fraud_indices, 'isFraud'] = 1
    
    # Introduce some correlation for the model to pick up
    # High amount + high V1 + high V2 = more likely fraud
    df.loc[(df['TransactionAmt'] > 500) & (df['V1'] > 1.5), 'isFraud'] = 1
    
    return df

if __name__ == "__main__":
    df = generate_synthetic_data()
    print(f"Generated {len(df)} samples.")
    print(f"Fraud Rate: {df['isFraud'].mean() * 100:.4f}%")
    df.to_csv('backend/synthetic_data.csv', index=False)
