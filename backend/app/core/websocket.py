from fastapi import WebSocket
from typing import List
import json


class ConnectionManager:
    """WebSocket bağlantı meneceri — admin dashboard-a real-time broadcast."""

    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, data: dict):
        """Bütün aktiv bağlantılara JSON mesaj göndər."""
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(data)
            except Exception:
                disconnected.append(connection)
        for conn in disconnected:
            self.disconnect(conn)


# Tək bir global instance — main.py-da import edilir
manager = ConnectionManager()
