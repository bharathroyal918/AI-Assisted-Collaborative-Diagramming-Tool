from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from sqlalchemy.orm import Session
import json
from typing import Optional

from ..websocket_manager import manager
from ..database import get_db
from ..models import User

router = APIRouter()

@router.websocket("/room/{room_id}")
async def websocket_endpoint(
    websocket: WebSocket, 
    room_id: str,
    token: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    # Basic authentication (you might want to improve this)
    user_id = f"user_{len(manager.active_connections.get(room_id, []))}"
    
    await manager.connect(websocket, room_id, user_id)
    
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Handle different message types
            if message["type"] == "draw":
                await manager.broadcast_to_room(room_id, {
                    "type": "draw",
                    "data": message["data"],
                    "user_id": user_id
                }, exclude=websocket)
            
            elif message["type"] == "clear":
                await manager.broadcast_to_room(room_id, {
                    "type": "clear",
                    "user_id": user_id
                }, exclude=websocket)
            
            elif message["type"] == "cursor":
                await manager.broadcast_to_room(room_id, {
                    "type": "cursor",
                    "data": message["data"],
                    "user_id": user_id
                }, exclude=websocket)
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast_to_room(room_id, {
            "type": "user_left",
            "user_id": user_id,
            "message": f"User {user_id} left the room"
        })