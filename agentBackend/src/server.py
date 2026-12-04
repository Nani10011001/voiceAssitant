from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from websocket.websocket import websocket_router


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    [
        "https://voice-assitant-eight.vercel.app",
         "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
app.include_router(websocket_router)

@app.get("/health")
def get_data(): 
    return {
        "status":"ok"
    }