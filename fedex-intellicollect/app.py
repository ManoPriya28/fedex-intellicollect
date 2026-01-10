#!/usr/bin/env python3
"""
IntelliCollect - Complete Web Application
Run with: python app.py
"""

from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import json
import random
from datetime import datetime, timedelta
import pandas as pd
import numpy as np

app = Flask(__name__)
app.secret_key = 'intellicollect_demo_2024'

# Mock data for demo
def generate_mock_cases(n=50):
    cases = []
    statuses = ['New', 'Assigned', 'In Progress', 'Resolved', 'Escalated']
    dcas = ['Alpha Recovery', 'Beta Collectors', 'Gamma Solutions', 'Delta Partners']
    priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
    
    for i in range(n):
        debt = random.randint(1000, 50000)
        days = random.randint(30, 365)
        case = {
            'id': f'FED-2024-{1000+i}',
            'debt_amount': debt,
            'days_overdue': days,
            'customer_name': f'Customer {i+1}',
            'customer_type': random.choice(['B2B', 'B2C', 'Enterprise']),
            'priority': random.choice(priorities),
            'priority_score': random.randint(30, 95),
            'status': random.choice(statuses),
            'assigned_to': random.choice(dcas),
            'created_date': (datetime.now() - timedelta(days=random.randint(1, 30))).strftime('%Y-%m-%d'),
            'last_update': (datetime.now() - timedelta(days=random.randint(0, 7))).strftime('%Y-%m-%d'),
            'recovery_probability': random.randint(40, 90)
        }
        cases.append(case)
    return cases

def get_kpi_data():
    return {
        'total_cases': 1247,
        'active_cases': 583,
        'recovery_rate': '54.2%',
        'avg_days_delinquent': 84,
        'sla_compliance': '91.5%',
        'escalation_rate': '9.2%',
        'total_recovered': '$2.8M',
        'monthly_target': '$450K',
        'dca_performance': [
            {'name': 'Alpha Recovery', 'recovery_rate': '58%', 'sla': '94%'},
            {'name': 'Beta Collectors', 'recovery_rate': '52%', 'sla': '89%'},
            {'name': 'Gamma Solutions', 'recovery_rate': '56%', 'sla': '92%'},
            {'name': 'Delta Partners', 'recovery_rate': '51%', 'sla': '88%'}
        ]
    }

@app.route('/')
def index():
    return redirect(url_for('dashboard'))

@app.route('/dashboard')
def dashboard():
    kpis = get_kpi_data()
    cases = generate_mock_cases(20)
    return render_template('dashboard.html', 
                         kpis=kpis, 
                         cases=cases[:10],
                         page_title='Executive Dashboard')

@app.route('/dca-portal')
def dca_portal():
    if not session.get('dca_logged_in'):
        return redirect(url_for('dca_login'))
    
    # Mock cases for DCA
    dca_cases = []
    for i in range(15):
        dca_cases.append({
            'id': f'FED-2024-{2000+i}',
            'debt_amount': random.randint(1500, 35000),
            'days_overdue': random.randint(45, 180),
            'customer_name': f'Customer {i+50}',
            'priority': random.choice(['MEDIUM', 'HIGH']),
            'priority_score': random.randint(50, 85),
            'status': random.choice(['Assigned', 'In Progress', 'Contact Attempted']),
            'assigned_date': (datetime.now() - timedelta(days=random.randint(1, 7))).strftime('%Y-%m-%d'),
            'sla_deadline': (datetime.now() + timedelta(days=random.randint(1, 14))).strftime('%Y-%m-%d')
        })
    
    return render_template('dca_portal.html', 
                          cases=dca_cases,
                          dca_name=session.get('dca_name', 'Alpha Recovery'),
                          page_title='DCA Agent Portal')

@app.route('/dca-login', methods=['GET', 'POST'])
def dca_login():
    if request.method == 'POST':
        session['dca_logged_in'] = True
        session['dca_name'] = request.form.get('dca_name', 'Alpha Recovery')
        return redirect(url_for('dca_portal'))
    return render_template('dca_login.html')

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

@app.route('/predict', methods=['POST'])
def predict():
    """API endpoint for AI predictions"""
    try:
        data = request.json
        
        # Use the AI model for prediction
        prediction = predict_priority(
            debt_amount=data.get('debt_amount', 5000),
            days_overdue=data.get('days_overdue', 90),
            customer_type=data.get('customer_type', 'B2B'),
            previous_payments=data.get('previous_payments', 2),
            credit_score=data.get('credit_score', 650),
            industry_risk=data.get('industry_risk', 'Medium'),
            location=data.get('location', 'Urban')
        )
        
        return jsonify({
            'success': True,
            'prediction': prediction
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'prediction': {
                'priority_level': 'HIGH',
                'priority_score': 78.5,
                'recommended_action': 'Immediate Assignment'
            }
        })

@app.route('/api/kpis')
def api_kpis():
    return jsonify(get_kpi_data())

@app.route('/api/cases')
def api_cases():
    limit = request.args.get('limit', 50, type=int)
    cases = generate_mock_cases(limit)
    return jsonify(cases)

@app.route('/api/update-case', methods=['POST'])
def update_case():
    data = request.json
    # In real app, update database
    return jsonify({'success': True, 'message': 'Case updated'})

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('dashboard'))

if __name__ == '__main__':
    print("\n🚀 Starting IntelliCollect Platform...")
    print("🌐 Open http://localhost:5000 in your browser")
    print("📊 Dashboard: http://localhost:5000/dashboard")
    print("🔐 DCA Portal: http://localhost:5000/dca-portal")
    print("\nPress Ctrl+C to stop\n")
    app.run(debug=True, port=5000)
    
    # Add this route to your existing app.py
@app.route('/index')
@app.route('/home')
def home():
    """Landing page for the IntelliCollect platform"""
    return render_template('index.html', page_title='IntelliCollect - Home')

# Update your existing '/' route to redirect to home or index
@app.route('/')
def index():
    return redirect(url_for('home'))  # or redirect(url_for('dashboard'))