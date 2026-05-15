from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import os
from .model import LightGBMModel

app = FastAPI(title="Loan Default Prediction Backend")

# Allow CORS for local testing
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class BorrowerFeatures(BaseModel):
    age: int
    income: float
    loan_amount: float
    cibil_score: int
    employment_duration: int
    dti: float

# Initialize model
ml_model = LightGBMModel()

@app.on_event("startup")
async def startup_event():
    # Ensure model is trained on startup if it doesn't exist
    if not os.path.exists('backend/lightgbm_pd_model.pkl'):
        from .data_engine import generate_synthetic_data
        print("Training model on startup...")
        generate_synthetic_data()
        ml_model.train()

@app.post("/predict-pd")
def predict_pd(features: BorrowerFeatures):
    try:
        feature_dict = features.dict()
        pd_score = ml_model.predict_pd(feature_dict)
        return {"pd": float(pd_score)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
def read_root():
    root_dir = os.path.dirname(os.path.dirname(__file__))
    return FileResponse(os.path.join(root_dir, "loan_default_prediction.html"))
