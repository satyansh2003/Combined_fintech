from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
import random
import os

app = FastAPI(title="Risk Dashboard API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Get absolute path of frontend directory
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

# Mock data generation endpoints
@app.get("/api/dashboard-stats")
def get_dashboard_stats():
    return {
        "active_alerts": random.randint(10, 50),
        "risk_score": round(random.uniform(2.0, 8.5), 1),
        "aml_flags": random.randint(0, 15),
        "market_sentiment": random.choice(["Positive", "Neutral", "Negative", "Highly Positive", "Highly Negative"])
    }

@app.get("/api/sentiment-trend")
def get_sentiment_trend():
    # Last 7 days mock data
    return {
        "labels": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        "positive": [random.randint(40, 80) for _ in range(7)],
        "negative": [random.randint(10, 40) for _ in range(7)],
        "neutral": [random.randint(20, 50) for _ in range(7)]
    }

@app.get("/api/aml-activities")
def get_aml_activities():
    activities = [
        {"id": "TRX-9921", "type": "High Value Transfer", "risk": "High", "status": "Pending Review", "amount": "$45,000"},
        {"id": "TRX-8834", "type": "Structuring Suspicion", "risk": "Medium", "status": "Investigating", "amount": "$9,500"},
        {"id": "TRX-7712", "type": "Cross-border Alert", "risk": "High", "status": "Escalated", "amount": "$120,000"},
        {"id": "TRX-6629", "type": "Velocity Rule", "risk": "Low", "status": "Cleared", "amount": "$2,500"},
        {"id": "TRX-5510", "type": "Sanctions Match", "risk": "Critical", "status": "Blocked", "amount": "$85,000"}
    ]
    return activities

# Mount static files
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

@app.get("/")
def serve_frontend():
    return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
