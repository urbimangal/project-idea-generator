# Project Idea Generator (IdeaForge)

A simple, clean full-stack **Project Idea Generator** built with React, Node.js, Express, and the Google Gemini API.

```text
React Form → Express REST API (POST /api/generate) → Gemini API → AI Response → React UI
```

---

## Features

- **3-step input form:** Skill level (`Beginner`, `Intermediate`, `Advanced`), selected technologies, and project goal (`Portfolio`, `Internship`, `Hackathon`, `Startup`).
- **Real Google Gemini integration:** Calls the official `@google/genai` SDK from the Express backend only — the API key is never exposed in the frontend.
- **Structured project idea output:** Title, description, recommended tech stack, 4–5 core features, step-by-step development roadmap, and difficulty level.
- **Practical UI states:** Loading indicator, clear error messages, **Generate Another Idea** button, and one-click **Copy Details** button.
- **Basic backend protection:** Input validation, rate limiting, `trust proxy` support, CORS restricted to `FRONTEND_URL`, and safe `try-catch` error handling.

---

## Project Structure

```text
project-idea-generator/
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── services/
│       └── geminiService.js
│
├── frontend/
│   ├── .env.example
│   ├── vercel.json
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── index.css
│       ├── App.jsx
│       └── components/
│           ├── Header.jsx
│           ├── InputForm.jsx
│           └── ProjectCard.jsx
│
├── render.yaml
├── .gitignore
└── README.md
```

No database is required for this project.

---

## Setup & Running Locally

### Prerequisites

- Node.js 22+ and `npm`
- A free [Google AI Studio Gemini API key](https://aistudio.google.com/apikey)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

*(On Windows PowerShell, run `Copy-Item .env.example .env`.)*

Open `backend/.env` and replace `your_api_key` with your Gemini API key:

```env
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-3.8-flash
PORT=3001
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:3001`.

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## API Endpoint

### `GET /`

Health check returning `{ "status": "ok" }`.

### `POST /api/generate`

**Request body:**

```json
{
  "skillLevel": "Intermediate",
  "techStack": ["React", "Node.js", "Express", "MongoDB"],
  "goal": "internship",
  "previousTitles": []
}
```

**Success response (`200 OK`):**

```json
{
  "title": "API Latency Regression Tracker",
  "description": "...",
  "techStack": ["React", "Node.js", "Express", "MongoDB"],
  "features": ["...", "...", "...", "..."],
  "roadmap": ["...", "...", "...", "...", "..."],
  "difficulty": "Intermediate"
}
```

**Error status codes:** `400` (invalid input), `429` (rate limit exceeded / free-tier quota hit), `502` (invalid/incomplete AI response), `503` (missing or invalid API key), `504` (timeout).

---

## Deployment

- **Backend (Render):** Use [render.yaml](./render.yaml) as a Render Blueprint and set `GEMINI_API_KEY` and `FRONTEND_URL` in Render's environment variables.
- **Frontend (Vercel):** Deploy `frontend/` with `VITE_API_BASE_URL` set to your live Render backend URL.

---

## Notes

- **Free Tier Quotas:** Gemini API free tier limits (RPM/TPM/RPD) can be monitored in [Google AI Studio](https://aistudio.google.com/rate-limit). You can also switch models via `GEMINI_MODEL` (for example `gemini-3.5-flash-lite` or `gemini-flash-latest`).
- **Lockfile sync:** Run `npm install` inside `backend/` locally so `backend/package-lock.json` stays synchronized with `backend/package.json`.
