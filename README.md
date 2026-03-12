# AI-Assisted Journal System

A full-stack web application that allows users to write journal entries after immersive nature sessions and uses Google's Gemini LLM to analyze their emotional state.

## Tech Stack
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Frontend:** React, Vite, Tailwind CSS
- **LLM Integration:** Google Gemini API (`@google/genai`)

## Prerequisites
- Node.js (v18+)
- MongoDB running locally or a MongoDB Atlas URI (Note: The app has an in-memory fallback if no DB is connected, for preview purposes).
- Gemini API Key

## Setup & Run Instructions

### 1. Project Setup
1. Clone the repository and navigate to the root directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/ai-journal
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3000
   ```
4. Start the full-stack server (Express + Vite):
   ```bash
   npm run dev
   ```
   *The application runs on `http://localhost:3000`.*

## Testing APIs Manually
You can test the backend using cURL or Postman.

**Create Entry:**
```bash
curl -X POST http://localhost:3000/api/journal \
-H "Content-Type: application/json" \
-d '{"userId":"123", "ambience":"forest", "text":"I felt very peaceful watching the trees."}'
```

**Analyze Text Only:**
```bash
curl -X POST http://localhost:3000/api/journal/analyze \
-H "Content-Type: application/json" \
-d '{"text":"The ocean waves made me feel calm and focused."}'
```

**Get Insights:**
```bash
curl http://localhost:3000/api/journal/insights/123
```

## Deployment Notes
To deploy this application:
1. Build the React frontend using `npm run build`.
2. Deploy the Node.js server to Render, Railway, or Heroku. Set `MONGODB_URI` and `GEMINI_API_KEY` in the platform's secret manager.
3. The Express server is configured to serve the static frontend files from the `dist` folder in production.
4. Use MongoDB Atlas for a managed cloud database.
