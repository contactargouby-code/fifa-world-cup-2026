"""WebSocket route for real-time updates."""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import asyncio
import json
import random
from datetime import datetime
from app.core.data_store import data_store

router = APIRouter()

active_connections: list[WebSocket] = []


async def broadcast(message: dict):
    """Broadcast a message to all connected clients."""
    disconnected = []
    for ws in active_connections:
        try:
            await ws.send_json(message)
        except Exception:
            disconnected.append(ws)
    for ws in disconnected:
        active_connections.remove(ws)


@router.websocket("/live")
async def websocket_live(websocket: WebSocket):
    """WebSocket endpoint for live match updates."""
    await websocket.accept()
    active_connections.append(websocket)
    try:
        # Send initial data
        await websocket.send_json({
            "type": "connected",
            "message": "Connected to FIFA World Cup 2026 Live Feed",
            "timestamp": datetime.utcnow().isoformat(),
        })

        # Send live updates every 5 seconds
        while True:
            await asyncio.sleep(5)
            
            # Simulate live match events
            live_events = [
                {"type": "goal", "team": "Argentina", "player": "Messi", "minute": random.randint(1, 90), "match_id": 1},
                {"type": "yellow_card", "team": "France", "player": "Mbappé", "minute": random.randint(1, 90), "match_id": 2},
                {"type": "substitution", "team": "Brazil", "player_in": "Rodrygo", "player_out": "Neymar", "minute": 65, "match_id": 3},
            ]
            event = random.choice(live_events)
            event["timestamp"] = datetime.utcnow().isoformat()

            await websocket.send_json({
                "type": "match_event",
                "data": event,
            })
    except WebSocketDisconnect:
        active_connections.remove(websocket)
    except Exception as e:
        if websocket in active_connections:
            active_connections.remove(websocket)
