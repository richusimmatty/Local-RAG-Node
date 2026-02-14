from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig
import uvicorn
import logging
import os

# Initialize FastAPI
app = FastAPI()

# Initialize logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Presidio engines
# We load these globally to avoid reloading on every request
try:
    analyzer = AnalyzerEngine()
    anonymizer = AnonymizerEngine()
    logger.info("Presidio engines initialized successfully.")
except Exception as e:
    logger.error(f"Failed to initialize Presidio engines: {e}")
    raise e

class MaskRequest(BaseModel):
    text: str

@app.get("/")
def read_root():
    return {"message": "Privacy Gate Active"}

@app.get("/health")
def health_check():
    return {"status": "up"}

@app.post("/mask")
def mask_text(request: MaskRequest):
    try:
        text = request.text
        # Analyze the text for PII
        # We explicitly list common PII entities to detect
        results = analyzer.analyze(
            text=text,
            entities=["PERSON", "EMAIL_ADDRESS", "LOCATION", "PHONE_NUMBER", "US_DRIVER_LICENSE", "IP_ADDRESS"],
            language='en'
        )
        
        # Define anonymization operators to replace with bracketed placeholders
        # Note: Presidio Anonymizer default replace is <ENTITY_TYPE>
        # We customize it to [ENTITY_TYPE] as per request if needed, or use default. 
        # User asked for [PERSON], [LOCATION]. 
        operators = {
            "PERSON": OperatorConfig("replace", {"new_value": "[PERSON]"}),
            "EMAIL_ADDRESS": OperatorConfig("replace", {"new_value": "[EMAIL]"}),
            "LOCATION": OperatorConfig("replace", {"new_value": "[LOCATION]"}),
            "PHONE_NUMBER": OperatorConfig("replace", {"new_value": "[PHONE]"}),
            "US_DRIVER_LICENSE": OperatorConfig("replace", {"new_value": "[LICENSE]"}),
            "IP_ADDRESS": OperatorConfig("replace", {"new_value": "[IP]"}),
        }
        
        # Anonymize the text
        anonymized_result = anonymizer.anonymize(
            text=text,
            analyzer_results=results,
            operators=operators
        )
        
        return {"scrubbed_text": anonymized_result.text}
    except Exception as e:
        logger.error(f"Error processing request: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8080)
