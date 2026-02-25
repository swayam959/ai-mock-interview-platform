# 🤖 AI Mock Interview Platform

<div align="center">

[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-18-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

**An AI-powered mock interview platform with real-time posture analysis, voice analysis, and personalized feedback.**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Architecture](#-architecture) • [Setup](#-getting-started) • [API Docs](#-api-documentation) • [Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

The AI Mock Interview Platform is a full-stack web application that helps job seekers prepare for technical and behavioral interviews using artificial intelligence. It provides:

- **AI-generated questions** tailored to your resume and target role
- **Real-time body language analysis** via webcam feed
- **Voice analysis** to track speaking pace and filler words
- **Instant feedback** on your answers using GPT
- **Comprehensive reports** with actionable insights

---

## ✨ Features

### 🧠 AI-Powered Interview Generation
- Resume parsing with ATS score calculation
- GPT-4 generated questions based on your resume, target role, and difficulty
- Support for Technical, HR, Behavioral, and Mixed interview types
- Company-style configurations: FAANG, Startup, Campus, Enterprise

### 📹 Real-Time Analysis
- **Posture tracking**: Monitor your posture score during the interview
- **Eye contact analysis**: Track how often you maintain eye contact
- **Gesture scoring**: Evaluate the use of hand gestures
- **Voice analysis**: Real-time WPM tracking and filler word detection (um, uh, like)

### 📊 Detailed Performance Reports
- Overall readiness score (0–100)
- Readiness level: Not Ready → Excellent
- Per-question answer analysis with AI feedback
- Body language, communication, and technical tabs
- PDF export capability

### 🎯 Smart Resume Analysis
- PDF/DOC resume parsing
- ATS (Applicant Tracking System) score
- Skill extraction and gap analysis
- Improvement suggestions

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 + TypeScript | UI framework |
| Vite 5 | Build tool & dev server |
| Tailwind CSS | Styling |
| Zustand | State management |
| React Router v6 | Client-side routing |
| Recharts | Data visualization |
| Socket.io Client | Real-time communication |
| Radix UI | Accessible UI primitives |
| Web Speech API | Voice recognition |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database |
| JWT | Authentication |
| Socket.io | Real-time events |
| Multer | File uploads |
| pdf-parse | Resume parsing |
| OpenAI SDK | AI question generation |
| bcryptjs | Password hashing |

### AI Service
| Technology | Purpose |
|------------|---------|
| Python + FastAPI | AI microservice |
| OpenAI GPT | Question & answer evaluation |
| PyPDF2 | PDF text extraction |
| Pydantic | Data validation |

---

## 🏗 Architecture

```mermaid
graph TB
    Client["🖥️ React Frontend\n(Port 5173)"]
    Backend["⚙️ Express Backend\n(Port 5000)"]
    AI["🤖 FastAPI AI Service\n(Port 8000)"]
    DB[("🗄️ MongoDB\n(Port 27017)")]
    OpenAI["🧠 OpenAI GPT-4"]

    Client -->|"REST API + JWT"| Backend
    Client -->|"WebSocket"| Backend
    Backend -->|"HTTP"| AI
    Backend -->|"Mongoose ODM"| DB
    AI -->|"OpenAI SDK"| OpenAI
    Backend -->|"Direct SDK"| OpenAI
```

### Data Flow

```
User uploads resume
    → Backend parses PDF (pdf-parse)
    → Extracts skills, experience, education
    → Calculates ATS score
    → Returns structured data

User starts interview
    → Frontend sends settings to backend
    → Backend calls OpenAI/AI-Service for questions
    → Interview session created in MongoDB
    → Frontend loads question one by one
    → Real-time webcam/voice analysis runs client-side
    → Each answer submitted to backend for AI evaluation
    → Metrics tracked via Socket.io

Interview completes
    → Backend calculates overall score (weighted average)
    → Determines readiness level
    → Generates comprehensive report
    → Frontend renders tabbed report with charts
```

---

## 📁 Project Structure

```
ai-mock-interview-platform/
├── frontend/                     # React + TypeScript app
│   ├── src/
│   │   ├── components/
│   │   │   ├── interview/        # WebcamAnalysis, VoiceAnalysis,
│   │   │   │                     # QuestionPanel, TimerCountdown,
│   │   │   │                     # RealtimeMetrics, AnswerInput
│   │   │   ├── report/           # OverallScore, BodyLanguageReport,
│   │   │   │                     # CommunicationReport, TechnicalReport,
│   │   │   │                     # ResumeReport
│   │   │   └── ui/               # shadcn/ui base components
│   │   ├── pages/
│   │   │   ├── Landing.tsx       # Marketing landing page
│   │   │   ├── Auth.tsx          # Login / Register
│   │   │   ├── Dashboard.tsx     # Stats & recent interviews
│   │   │   ├── ResumeUpload.tsx  # Drag-drop resume upload
│   │   │   ├── InterviewSetup.tsx # Configure interview
│   │   │   ├── InterviewSession.tsx # Live interview
│   │   │   └── InterviewReport.tsx  # Detailed report
│   │   ├── hooks/
│   │   │   ├── useWebcam.ts      # Webcam access
│   │   │   ├── useVoiceAnalysis.ts # Web Speech API
│   │   │   ├── usePoseDetection.ts # Body language scoring
│   │   │   └── useInterviewSession.ts # State machine
│   │   ├── store/index.ts        # Zustand global store
│   │   └── utils/api.ts          # Axios instance + API calls
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                      # Node.js + Express API
│   ├── src/
│   │   ├── controllers/          # authController, resumeController,
│   │   │                         # interviewController, reportController
│   │   ├── models/               # User, Resume, Interview, Report
│   │   ├── routes/               # auth, resume, interview, dashboard
│   │   ├── middleware/auth.js    # JWT authentication middleware
│   │   ├── services/
│   │   │   ├── openaiService.js  # GPT question generation & evaluation
│   │   │   ├── resumeParser.js   # PDF parsing & skill extraction
│   │   │   └── scoreCalculator.js # Score computation logic
│   │   └── app.js               # Express + Socket.io setup
│   ├── package.json
│   └── .env.example
│
├── ai-service/                   # Python FastAPI microservice
│   ├── main.py                   # FastAPI app
│   ├── routers/
│   │   ├── resume.py             # /parse-resume endpoint
│   │   ├── nlp.py                # /generate-questions endpoint
│   │   └── scoring.py            # /evaluate-answer endpoint
│   ├── utils/                    # Helper utilities
│   ├── requirements.txt
│   └── Dockerfile
│
└── docker-compose.yml            # Full stack orchestration
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB (local or Atlas)
- OpenAI API key (optional, falls back to mock questions)

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/your-org/ai-mock-interview-platform.git
cd ai-mock-interview-platform

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp ai-service/.env.example ai-service/.env

# Edit .env files with your values (especially OPENAI_API_KEY)
nano backend/.env

# Start all services
docker-compose up --build

# Access the app
open http://localhost:5173
```

### Option 2: Manual Setup

#### 1. Start MongoDB
```bash
# Using MongoDB locally
mongod --dbpath /data/db

# Or use MongoDB Atlas connection string in .env
```

#### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your values
npm install
npm run dev
# Backend runs on http://localhost:5000
```

#### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

#### 4. AI Service Setup
```bash
cd ai-service
cp .env.example .env
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# AI Service runs on http://localhost:8000
```

---

## 🔐 Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/ai-mock-interview` |
| `JWT_SECRET` | JWT signing secret | *(required)* |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `OPENAI_API_KEY` | OpenAI API key | *(optional, uses mock fallback)* |
| `AI_SERVICE_URL` | Python AI service URL | `http://localhost:8000` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `MAX_FILE_SIZE` | Max upload size (bytes) | `10485760` (10MB) |
| `UPLOAD_DIR` | Resume upload directory | `uploads` |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `/api` |
| `VITE_SOCKET_URL` | Socket.io server URL | `http://localhost:5000` |

### AI Service (`ai-service/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key | *(optional)* |

---

## 📖 API Documentation

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/login` | Login and get JWT |
| `GET` | `/api/auth/me` | Get current user |
| `PUT` | `/api/auth/profile` | Update profile |

### Resume

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/resume/upload` | Upload resume file |
| `GET` | `/api/resume` | Get all user resumes |
| `GET` | `/api/resume/:id` | Get specific resume |
| `GET` | `/api/resume/:id/suggestions` | Get ATS suggestions |
| `DELETE` | `/api/resume/:id` | Delete resume |

### Interview

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/interview/create` | Create new interview |
| `GET` | `/api/interview` | List all interviews |
| `GET` | `/api/interview/:id` | Get interview details |
| `GET` | `/api/interview/:id/question/:index` | Get question by index |
| `POST` | `/api/interview/:id/answer/:index` | Submit answer |
| `POST` | `/api/interview/:id/complete` | Complete interview |
| `GET` | `/api/interview/:id/report` | Get interview report |

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard/stats` | Get performance stats |
| `GET` | `/api/dashboard/recent` | Get recent interviews |

### AI Service

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/parse-resume/` | Parse resume file |
| `POST` | `/generate-questions/` | Generate questions |
| `POST` | `/evaluate-answer/` | Evaluate answer |
| `GET` | `/health` | Health check |

---

## 🎯 Interview Scoring

The overall score is calculated as a weighted average:

| Component | Weight | Description |
|-----------|--------|-------------|
| Technical Answers | 40% | Average score of all question answers |
| Communication | 25% | Voice clarity, pace, filler words |
| Body Language | 20% | Posture, eye contact, gestures |
| Confidence | 15% | Overall presence score |

### Readiness Levels

| Score Range | Level |
|-------------|-------|
| 85–100 | 🏆 Excellent |
| 70–84 | ✅ Interview Ready |
| 55–69 | ⚡ Almost Ready |
| 40–54 | 📈 Needs Improvement |
| 0–39 | 🔄 Not Ready |

---

## 🔌 Socket.io Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join-interview` | Client → Server | Join interview room |
| `leave-interview` | Client → Server | Leave interview room |
| `metrics-update` | Client → Server | Send real-time metrics |
| `metrics-updated` | Server → Client | Broadcast metrics update |
| `answer-evaluated` | Server → Client | Answer evaluation result |
| `resume-parsed` | Server → Client | Resume parsing complete |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Development Guidelines
- Follow TypeScript strict mode for frontend code
- Use ESLint + Prettier for code formatting
- Write descriptive commit messages
- Add comments for complex business logic
- Test both with and without OpenAI API key

### Code Style
- **Frontend**: TypeScript, functional components, hooks
- **Backend**: CommonJS modules, async/await
- **AI Service**: Python type hints, Pydantic models
- **Git**: Conventional commits format

---

## 🔒 Security Notes

- Never commit `.env` files with real secrets
- JWT secrets should be at least 32 characters
- Restrict CORS to your production domain
- Validate file uploads (type, size, content)
- Rate limit API endpoints in production
- Use HTTPS in production

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2024 AI Mock Interview Platform

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

<div align="center">

Built with ❤️ using React, Node.js, FastAPI, and MongoDB

**[⬆ Back to top](#-ai-mock-interview-platform)**

</div>