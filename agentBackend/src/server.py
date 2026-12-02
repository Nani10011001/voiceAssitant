from fastapi import FastAPI

from websocket.websocket import websocket_router


app = FastAPI()


app.include_router(websocket_router)

@app.get("/health")
def get_data(): 
    return {
        "status":"ok"
    }