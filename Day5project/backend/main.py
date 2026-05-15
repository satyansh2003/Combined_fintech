from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
import random

app = FastAPI(title="InsurTech API", description="Backend API for InsurTech Analytics & Board Presentation Platform")

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/risk-metrics")
def get_risk_metrics():
    """Returns data for the Price Risk Analytics dashboard."""
    return {
        "lossRatios": {
            "historical": [68.2, 70.5, 65.1, 72.3, 69.8, 71.4],
            "projected": [72.1, 71.8, 73.5, 74.2, 73.9, 75.1],
            "months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
        },
        "priceRiskDistribution": {
            "lowRisk": random.randint(400, 600),
            "mediumRisk": random.randint(200, 400),
            "highRisk": random.randint(50, 150),
            "extremeRisk": random.randint(10, 50)
        },
        "premiumVsExpectedLoss": {
            "premiums": [1.2, 1.3, 1.4, 1.35, 1.5, 1.6],
            "expectedLoss": [0.8, 0.9, 0.95, 0.85, 1.0, 1.1],
            "units": "Millions ($)"
        }
    }

@app.get("/api/integration")
def get_integration_status():
    """Returns mock status of various data integrations."""
    return {
        "healthScore": 96.5,
        "activePipelines": 12,
        "failedEvents": random.randint(0, 5),
        "systems": [
            {"name": "Legacy CRM (Salesforce)", "status": "Healthy", "latency": "45ms", "uptime": "99.99%"},
            {"name": "Real-time Telematics API", "status": "Healthy", "latency": "12ms", "uptime": "99.95%"},
            {"name": "Claims Processing Engine", "status": "Warning", "latency": "350ms", "uptime": "98.50%"},
            {"name": "External Weather Data Feed", "status": "Healthy", "latency": "85ms", "uptime": "99.9%"}
        ],
        "syncThroughput": {
            "times": ["10:00", "10:15", "10:30", "10:45", "11:00", "11:15"],
            "recordsPerMinute": [1500, 1800, 1650, 1900, 1750, 1600]
        }
    }

@app.get("/api/board-summary")
def get_board_summary():
    """Aggregates high-level metrics for the final executive pitch."""
    return {
        "kpis": {
            "totalGWP": "$45.2M",  # Gross Written Premium
            "gwpGrowth": "+12.4%",
            "combinedRatio": "94.2%",
            "combinedRatioChange": "-1.5%",
            "customerRetention": "92.8%",
            "retentionChange": "+0.5%",
            "aiRiskSavings": "$2.4M",
            "savingsGrowth": "+15.2%"
        },
        "strategicInsights": [
            "Our new telematics integration has successfully reduced high-risk driver onboarding by 18%.",
            "Price risk models indicate a 5% margin improvement opportunity in the Northeast property market.",
            "Legacy claims integration latency was reduced, improving automated payout speed by 40%."
        ]
    }

frontend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
app.mount("/static", StaticFiles(directory=frontend_dir), name="static")

@app.get("/")
def serve_index():
    return FileResponse(os.path.join(frontend_dir, "index.html"))
