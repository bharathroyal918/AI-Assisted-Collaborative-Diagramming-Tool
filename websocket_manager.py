from fastapi import WebSocket
from typing import Dict, List
import json
import asyncio

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}
        self.user_rooms: Dict[WebSocket, str] = {}

    async def connect(self, websocket: WebSocket, room_id: str, user_id: str):
        await websocket.accept()
        
        if room_id not in self.active_connections:
            self.active_connections[room_id] = []
        
        self.active_connections[room_id].append(websocket)
        self.user_rooms[websocket] = room_id
        
        # Notify others in the room
        await self.broadcast_to_room(room_id, {
            "type": "user_joined",
            "user_id": user_id,
            "message": f"User {user_id} joined the room"
        }, exclude=websocket)

    def disconnect(self, websocket: WebSocket):
        room_id = self.user_rooms.get(websocket)
        if room_id and room_id in self.active_connections:
            self.active_connections[room_id].remove(websocket)
            if websocket in self.user_rooms:
                del self.user_rooms[websocket]
            
            if not self.active_connections[room_id]:
                del self.active_connections[room_id]

    async def send_personal_message(self, message: str, websocket: WebSocket):
        try:
            await websocket.send_text(message)
        except:
            pass

    async def broadcast_to_room(self, room_id: str, message: dict, exclude: WebSocket = None):
        if room_id in self.active_connections:
            message_str = json.dumps(message)
            disconnected = []
            
            for connection in self.active_connections[room_id]:
                if connection != exclude:
                    try:
                        await connection.send_text(message_str)
                    except:
                        disconnected.append(connection)
            
            # Clean up disconnected clients
            for conn in disconnected:
                if conn in self.active_connections[room_id]:
                    self.active_connections[room_id].remove(conn)
                if conn in self.user_rooms:
                    del self.user_rooms[conn]

manager = ConnectionManager()