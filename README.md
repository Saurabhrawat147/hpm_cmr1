# HCP CRM Application

## Setup Instructions

### Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run the backend server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   The backend will run on `http://localhost:8000`

### Frontend Setup
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```
   The frontend will open at `http://localhost:3000`

## What Was Fixed
- ✅ Added CORS middleware to the backend to allow frontend requests
- ✅ Created `package.json` with all required dependencies (React, Axios, Redux)
- ✅ Created `index.html` for the React app
- ✅ Created `index.js` entry point for React
- ✅ Created `.env` file with API URL configuration

## How It Works
1. The frontend (React) runs on port 3000
2. The backend (FastAPI) runs on port 8000
3. When you click "Send" in the chat interface, it sends a request to the backend at `http://localhost:8000/chat`
4. The backend processes the message through the LangGraph agent and returns a response
5. The response is displayed in the chat interface

Both servers need to be running for the application to work properly.
