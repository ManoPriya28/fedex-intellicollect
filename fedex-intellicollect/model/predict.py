import joblib
import pandas as pd
import numpy as np

def predict_priority(debt_amount, days_overdue, customer_type, 
                     previous_payments, credit_score, industry_risk, location):
    """Simplified prediction for demo"""
    # Quick calculation (in real app, use the trained model)
    score = (
        min(debt_amount / 10000, 1) * 30 +
        min(days_overdue / 180, 1) * 25 +
        (5 if customer_type == 'Enterprise' else 3 if customer_type == 'B2B' else 1) * 10 +
        min(previous_payments / 5, 1) * 15 +
        (credit_score / 850) * 20
    )
    
    if industry_risk == 'High':
        score -= 10
    elif industry_risk == 'Low':
        score += 5
    
    priority = 'HIGH' if score > 70 else 'MEDIUM' if score > 50 else 'LOW'
    
    return {
        'priority_level': priority,
        'priority_score': min(max(score, 0), 100),
        'recommended_action': 'Immediate Assignment' if priority == 'HIGH' 
                             else 'Queue for Review' if priority == 'MEDIUM'
                             else 'Monitor'
    }