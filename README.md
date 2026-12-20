# Green Valley Residency — AI Real Estate Voice Assistant

A full-stack, voice-first real-estate consultation prototype. Visitors submit their contact details and then speak naturally with an AI assistant about Green Valley Residency.

**Project status:** Active portfolio project. Core voice, agent-routing, retrieval, and memory components are present in the repository. Some URLs and file paths are still local-development configuration; see the setup and limitations sections.

## 🚀 Live Demo
 Before accessing the live application

This project is deployed using Render's free-tier hosting. Backend services may become inactive after a period of inactivity.

Before testing the live application:

Open the [Express Backend Health Check](https://backend-voiceassistant.onrender.com/health).

Open the [FastAPI AI Service Health Check](https://voiceassitant-agent.onrender.com/health).


Allow the services some time to start.

Once the services are active, open the voice assistant Agent Frontend.
Open the [voice assistant](https://voice-assitant-eight.vercel.app/)

## Demo vedio




https://github.com/user-attachments/assets/2952ab37-bf3d-4aa1-8667-692d1f7e3fb1


## Problem Statement

Property discovery commonly depends on static brochures, repetitive enquiry forms, and human follow-ups. A brochure may contain answers about unit types, amenities, location, and project details, but visitors must search it manually. A basic lead form captures contact information without helping the visitor explore the property. Text chat can help, but it does not provide the convenience of a natural spoken conversation.

The challenge is to build an interactive property assistant that can capture a lead, understand spoken questions, answer from project-specific material, maintain context across follow-up questions, and respond with speech in near real time.

## Solution

This project connects a lead-capture workflow with a real-time AI voice experience:

- A React interface collects visitor details and provides microphone, listening, playback, and stop controls.
- An Express API validates enquiry data and creates a visitor/session record in MongoDB.
- A FastAPI service manages the WebSocket audio conversation.
- Deepgram converts microphone audio into text and generates spoken responses.
- LangGraph classifies the user's intent and routes general conversation or property questions to the appropriate node.
- LlamaIndex retrieves relevant information from the Green Valley Residency brochure, grounding property responses in a project document.
- Upstash Redis stores a bounded recent conversation history for session continuity.

## User Journey and Workflow

### 1. Enquiry and session setup
1. Visitor enters a name and phone number in the React form.
2. The frontend submits the data to Express.
3. Zod validates the payload; the service checks for an existing phone number.
4. MongoDB stores the visitor record with a generated session ID.
5. The API returns the session details; the frontend stores them in session storage and opens the assistant interface.

### 2. Voice connection
1. Visitor clicks **Start conversation** and grants microphone access.
2. The browser opens a WebSocket connection to FastAPI at the /ws endpoint.
3. The frontend sends a user_info message containing the session ID and visitor metadata.
4. MediaRecorder captures audio and sends audio chunks over the WebSocket.

### 3. Speech-to-text
1. FastAPI forwards audio chunks to Deepgram's streaming STT connection.
2. Deepgram Nova-3 transcribes speech.
3. Finalized transcripts enter an asynchronous queue for processing.

### 4. Intent-aware agent workflow
LangGraph begins with an intent-classification node. The current graph routes:
- General conversation, greetings, and small talk to the general-chat node.
- Green Valley Residency questions (such as property, unit types, location, and availability) to the property retrieval node.

This explicit routing keeps domain-specific behavior separate and provides a foundation for adding more intents later.

### 5. Retrieval-augmented property response
1. The transcript becomes a retrieval query.
2. LlamaIndex searches the indexed residency brochure for relevant passages.
3. Retrieved context and recent conversation history are added to the property prompt.
4. The Groq-hosted language model generates the answer using that context.

RAG is used because property details should be based on the project's source material, not simply on a language model's general knowledge.

### 6. Conversation memory
Messages are stored in Upstash Redis under a session-specific key. The implementation retrieves a limited recent history and refreshes a TTL (currently 30 minutes), allowing follow-up questions while keeping context bounded.

### 7. Text-to-speech and streamed playback
1. The agent produces a text response.
2. FastAPI sends an audio_start control event.
3. Deepgram Aura-2 Athena generates MP3 audio chunks.
4. The backend streams chunks as binary WebSocket messages.
5. The frontend queues and plays the chunks using Media Source Extensions where supported, with a Blob fallback.
6. An audio_end event signals completion.

### 8. Interruption and cleanup
When the visitor begins speaking during a response, the STT callback can cancel the active agent/TTS task and notify the frontend to stop playback. Stopping or closing the session also releases the recorder, microphone tracks, WebSocket, audio resources, and Deepgram connection.

## Architecture

    Visitor
      |
      v
    React + TypeScript UI ---- Enquiry form ----> Express API ----> MongoDB
      |                                           |
      |<----------- session ID -------------------|
      |
      | WebSocket: audio + session metadata
      v
    FastAPI voice service
      |
      +--> Deepgram Nova-3 STT --> Transcript queue
      |                              |
      |                              v
      |                        LangGraph workflow
      |                         /           \
      |                  General chat     Property intent
      |                       |               |
      |                       |         LlamaIndex retrieval
      |                       |               |
      |                       |      Green Valley brochure
      |                       \              /
      |                         Groq LLM
      |                            |
      |                     Deepgram TTS
      |                            |
      |<------ streamed MP3 chunks-|
      |
      v
    Browser audio playback

    Conversation history <----> Upstash Redis (session-scoped TTL)

## Technology Stack

| Area | Technology | Purpose |
|---|---|---|
| UI | React, TypeScript, Vite, Tailwind CSS, Framer Motion | Enquiry and voice interface |
| Browser audio | MediaDevices, MediaRecorder, WebSocket, MediaSource | Capture and streamed playback |
| API | Node.js, Express, TypeScript, Axios | Form and application API |
| Data | MongoDB, Mongoose | Visitor and session metadata |
| Agent server | Python, FastAPI, Uvicorn | WebSocket and AI service |
| Orchestration | LangGraph, LangChain | Intent classification and conditional routing |
| LLM | Groq through ChatGroq | Classification and response generation |
| Speech | Deepgram Nova-3 STT, Aura-2 Athena TTS | Speech recognition and synthesis |
| RAG | LlamaIndex, LlamaParse, BGE embeddings | Brochure parsing and semantic retrieval |
| Memory | Upstash Redis | Recent conversation history |
| Validation | Zod, Pydantic | Request validation |

## Repository Structure

    voiceAssitant/
    ├── frontend/              # React + TypeScript voice UI
    │   └── src/
    │       ├── components/    # MicSpeaker voice component
    │       └── pages/         # Enquiry/home page
    ├── backend/               # Express + TypeScript API
    │   └── src/
    │  
    │       ├── Db/            # MongoDB connection
    │       ├── Form/          # Form service, controller, routes
    │       └── Validation/    # Zod validation
    └── agentBackend/          # FastAPI + LangGraph agent
        └── src/
            ├── Agents/        # Graph, agent nodes, prompts, services
            ├── Deepgram/      # STT and TTS adapters
            ├── Memory/        # Redis short-term memory
            ├── rag/           # Brochure and retrieval/index code
            ├── websocket/     # Real-time audio endpoint
            └── server.py      # FastAPI entry point

## Run Locally

### Requirements
- Node.js and npm
- Python 3.12+
- Poetry
- MongoDB
- API credentials for Groq, Deepgram, LlamaParse, Hugging Face, and Upstash Redis

### Frontend

    cd frontend
    npm install
    npm run dev

### Express backend

Create backend/.env with the variables used by the backend:

    PORT=4000
    MONG_URL=your_mongodb_connection_string
   

Then run:

    cd backend
    npm install
    npm run dev

### FastAPI agent backend

Create agentBackend/.env:

    GROQ_API=your_groq_api_key
    DEEPGRAM_API_KEY=your_deepgram_api_key
    LLAMAPARSER_API_KEY=your_llamaparse_api_key
    HF_TOKEN=your_huggingface_token
    UPSTASH_REDIS_REST_URL=your_upstash_redis_url
    UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

Then run:

    cd agentBackend
    poetry install
    poetry run uvicorn server:app  --reload --port 8000

### Configuration note

The checked-in frontend currently uses local URLs for the Express API and WebSocket, and the agent code contains a machine-specific brochure/index path. Update these to environment-driven, project-relative configuration before running on another machine or deploying. Production deployments should use HTTPS/WSS, restricted CORS, and managed secrets.

## Engineering Decisions

- **Voice-first UX:** lets visitors ask multiple questions naturally without navigating a static FAQ.
- **Service separation:** Express owns application/lead data; FastAPI handles asynchronous agent and audio work.
- **LangGraph routing:** makes the conversation flow explicit and extensible.
- **RAG:** retrieves project-specific facts from a brochure to improve factual grounding.
- **Redis memory:** enables contextual follow-ups with bounded history and expiry.
- **Streaming audio:** starts playback from generated chunks rather than waiting for a complete audio file; interruption is supported by cancelling in-flight work.

## Limitations and Future Work

This is a development-stage portfolio project, not a claim of production-grade deployment. Current improvements to prioritize:

- Move API and WebSocket endpoints into environment variables.
- Replace absolute local document/index paths with portable configuration.
- Add an environment template and startup validation for required secrets.
- Improve user-facing handling of network, STT, LLM, retrieval, and TTS failures.
- Add privacy-conscious logging and consent-aware handling of phone numbers and transcripts.
- Normalize phone numbers and enforce uniqueness at the database level.
- Add rate limiting, health checks, structured logs, and timeouts.
- Test form validation, graph routing, retrieval, WebSocket lifecycle, and interruption behavior.
- Add source-grounded response behavior and fallback answers when retrieval is weak.

These items are future improvements and are not described as already implemented.

## Portfolio Description

**Green Valley Residency AI Voice Assistant** is a full-stack conversational real-estate prototype that turns a property enquiry into a real-time voice consultation. It combines lead capture, streaming speech recognition, intent-aware LangGraph orchestration, brochure-based RAG, Redis conversation memory, and streamed text-to-speech.

The project demonstrates how frontend audio systems, backend APIs, and AI components can be integrated into one user-focused workflow.

## Author

**Nani Kumar**  
GitHub: https://github.com/Nani10011001
