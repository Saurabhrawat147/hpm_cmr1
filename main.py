from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from graph import graph # Import your graph
import re

app = FastAPI()

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    history: list = []

def extract_form_data(user_message: str, ai_response: str):
    """
    Extracts HCP name, interaction type, notes, and sentiment from user message and AI response.
    """
    extracted = {
        "hcp_name": "",
        "interaction_type": "",
        "notes": "",
        "sentiment": ""
    }
    
    # Extract HCP Name (look for "Dr.", "Mr.", "Ms.", etc. followed by a name)
    hcp_match = re.search(r'(?:Dr\.?|Mr\.?|Ms\.?|Mrs\.?|Professor)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)', user_message, re.IGNORECASE)
    if hcp_match:
        extracted["hcp_name"] = hcp_match.group(0).strip()
    else:
        # Try to find any capitalized name after "met" or "spoke with"
        name_match = re.search(r'(?:met|spoke with|talked to|visited)\s+(?:Dr\.?|Mr\.?|Ms\.?|Mrs\.?)?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)', user_message, re.IGNORECASE)
        if name_match:
            extracted["hcp_name"] = name_match.group(1).strip()
    
    # Extract Interaction Type
    if re.search(r'\b(call|phone|called)\b', user_message, re.IGNORECASE):
        extracted["interaction_type"] = "Call"
    elif re.search(r'\b(meeting|met|visit|visited|in-person)\b', user_message, re.IGNORECASE):
        extracted["interaction_type"] = "Meeting"
    
    # Extract Sentiment
    if re.search(r'\b(positive|good|great|excellent|enthusiastic|interested)\b', user_message, re.IGNORECASE):
        extracted["sentiment"] = "Positive"
    elif re.search(r'\b(negative|poor|bad|disappointed|uninterested)\b', user_message, re.IGNORECASE):
        extracted["sentiment"] = "Negative"
    elif re.search(r'\b(neutral|okay|so-so|neither|mixed)\b', user_message, re.IGNORECASE):
        extracted["sentiment"] = "Neutral"
    
    # Extract Notes (use the user message as notes)
    extracted["notes"] = user_message.strip()
    
    return extracted

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    """
    Endpoints that receives user input (e.g., 'I met Dr. Smith...')
    and extracts form data without calling the LLM.
    """
    # Extract form data from user message
    extracted_data = extract_form_data(request.message, "")
    
    # Generate a simple AI response
    ai_response = f"✓ Logged interaction: {extracted_data['hcp_name']} - {extracted_data['interaction_type']} - Sentiment: {extracted_data['sentiment']}"
    
    # Return the AI's response along with extracted form data
    return {
        "response": ai_response,
        "extracted_data": extracted_data
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)