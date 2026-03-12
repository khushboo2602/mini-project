from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "ai_engine"})

@app.route('/categorize', methods=['POST'])
def categorize_expense():
    data = request.json
    description = data.get('description', '')
    
    # Placeholder for actual categorization logic (e.g. OpenAI or simple NLP)
    # Simple rule-based fallback for demo
    description_lower = description.lower()
    category = "Other"
    
    if any(word in description_lower for word in ['food', 'lunch', 'dinner', 'restaurant', 'grocery']):
        category = "Food & Dining"
    elif any(word in description_lower for word in ['uber', 'taxi', 'bus', 'train', 'fuel', 'gas']):
        category = "Transportation"
    elif any(word in description_lower for word in ['rent', 'electricity', 'water', 'internet', 'bill']):
        category = "Bills & Utilities"
    elif any(word in description_lower for word in ['movie', 'netflix', 'spotify', 'game']):
        category = "Entertainment"
        
    return jsonify({
        "description": description,
        "predicted_category": category,
        "confidence": 0.85
    })

@app.route('/predict', methods=['POST'])
def predict_spending():
    # Placeholder for Time-series forecasting
    data = request.json
    return jsonify({
        "message": "Prediction model placeholder",
        "predicted_next_month_total": 5000
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(debug=True, port=port)
