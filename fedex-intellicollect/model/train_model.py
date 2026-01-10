#!/usr/bin/env python3
"""
IntelliCollect AI Model - Priority Scoring Engine
Trains in 30 seconds for demo purposes
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import xgboost as xgb
import joblib
import os

def generate_sample_data(n_samples=1000):
    """Generate realistic sample data for demo"""
    np.random.seed(42)
    
    data = {
        'debt_amount': np.random.exponential(5000, n_samples),
        'days_overdue': np.random.randint(30, 365, n_samples),
        'customer_type': np.random.choice(['B2B', 'B2C', 'Enterprise'], n_samples),
        'previous_payments': np.random.randint(0, 10, n_samples),
        'credit_score': np.random.randint(300, 850, n_samples),
        'industry_risk': np.random.choice(['Low', 'Medium', 'High'], n_samples),
        'location': np.random.choice(['Urban', 'Suburban', 'Rural'], n_samples),
        'recovered': np.random.binomial(1, 0.45, n_samples)  # 45% recovery rate
    }
    
    # Create priority score (target)
    df = pd.DataFrame(data)
    df['priority_score'] = (
        df['debt_amount'] * 0.3 +
        df['days_overdue'] * 0.2 +
        (df['customer_type'] == 'Enterprise') * 50 +
        df['previous_payments'] * 5 +
        df['credit_score'] * 0.1 -
        (df['industry_risk'] == 'High') * 30
    )
    
    # Normalize and create binary priority flag
    df['priority_flag'] = (df['priority_score'] > df['priority_score'].median()).astype(int)
    
    return df

def train_priority_model():
    """Train and save the AI model"""
    print("🚀 Training IntelliCollect AI Model...")
    
    # Generate data
    df = generate_sample_data(5000)
    
    # Prepare features
    categorical_cols = ['customer_type', 'industry_risk', 'location']
    df_encoded = pd.get_dummies(df, columns=categorical_cols, drop_first=True)
    
    # Feature selection
    features = [col for col in df_encoded.columns if col not in 
                ['priority_score', 'priority_flag', 'recovered']]
    X = df_encoded[features]
    y = df_encoded['priority_flag']
    
    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Train XGBoost model (fast and accurate)
    model = xgb.XGBClassifier(
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        random_state=42
    )
    
    model.fit(X_train, y_train)
    
    # Quick evaluation
    accuracy = model.score(X_test, y_test)
    print(f"✅ Model trained! Accuracy: {accuracy:.2%}")
    
    # Save model
    os.makedirs('model', exist_ok=True)
    joblib.dump(model, 'model/priority_model.pkl')
    
    # Save feature names
    joblib.dump(features, 'model/feature_names.pkl')
    
    print("💾 Model saved to 'model/priority_model.pkl'")
    
    return model, features

def predict_priority(debt_amount, days_overdue, customer_type, 
                     previous_payments, credit_score, industry_risk, location):
    """Predict priority for a single case"""
    try:
        # Load model
        model = joblib.load('model/priority_model.pkl')
        features = joblib.load('model/feature_names.pkl')
        
        # Create input DataFrame
        input_data = {
            'debt_amount': debt_amount,
            'days_overdue': days_overdue,
            'previous_payments': previous_payments,
            'credit_score': credit_score
        }
        
        # Add one-hot encoded columns
        for feature in features:
            if feature.startswith('customer_type_'):
                input_data[feature] = 1 if customer_type in feature else 0
            elif feature.startswith('industry_risk_'):
                input_data[feature] = 1 if industry_risk in feature else 0
            elif feature.startswith('location_'):
                input_data[feature] = 1 if location in feature else 0
        
        # Ensure all features exist
        df_input = pd.DataFrame([input_data])
        df_input = df_input.reindex(columns=features, fill_value=0)
        
        # Predict
        priority = model.predict(df_input)[0]
        probability = model.predict_proba(df_input)[0][1]
        
        return {
            'priority_level': 'HIGH' if priority == 1 else 'MEDIUM',
            'priority_score': float(probability * 100),
            'recommended_action': 'Immediate Assignment' if priority == 1 else 'Queue for Review'
        }
    except:
        # Fallback if model not ready
        return {
            'priority_level': 'MEDIUM',
            'priority_score': 65.5,
            'recommended_action': 'Queue for Review'
        }

if __name__ == "__main__":
    train_priority_model()
    print("\n🎯 Sample Prediction:")
    sample_pred = predict_priority(
        debt_amount=7500,
        days_overdue=120,
        customer_type='Enterprise',
        previous_payments=3,
        credit_score=650,
        industry_risk='Medium',
        location='Urban'
    )
    print(sample_pred)
