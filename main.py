from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import json
import asyncio
from typing import Dict, List
import uvicorn
import os
from dotenv import load_dotenv

from .database import engine, Base, get_db
from .websocket_manager import ConnectionManager
from .auth import get_current_user
from .routes import auth_routes, diagram_routes, websocket_routes, ai_routes
from .models import User, Diagram

load_dotenv()

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Collaborative Diagramming API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include routers
app.include_router(auth_routes.router, prefix="/api/auth", tags=["auth"])
app.include_router(diagram_routes.router, prefix="/api/diagrams", tags=["diagrams"])
app.include_router(websocket_routes.router, prefix="/ws", tags=["websocket"])
app.include_router(ai_routes.router, prefix="/api", tags=["ai"])  # ← ADD THIS LINE


# Include routers
# app.include_router(auth_routes.router, prefix="/api/auth", tags=["auth"])
# app.include_router(diagram_routes.router, prefix="/api/diagrams", tags=["diagrams"])
# app.include_router(websocket_routes.router, prefix="/ws", tags=["websocket"])
# app.include_router(ai_routes.router, prefix="/api", tags=["ai"])

# Connection manager for WebSockets
manager = ConnectionManager()

@app.get("/")
async def root():
    return {"message": "AI Collaborative Diagramming API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)


# app.include_router(ai_routes.router, prefix="/api", tags=["ai"])































# # from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException
# # from fastapi.middleware.cors import CORSMiddleware
# # from fastapi.staticfiles import StaticFiles
# # import json
# # import asyncio
# # from typing import Dict, List
# # import uvicorn
# # import os
# # from dotenv import load_dotenv

# # from .database import engine, Base, get_db
# # from .websocket_manager import ConnectionManager
# # from .auth import get_current_user
# # from .routes import auth_routes, diagram_routes, websocket_routes, ai_routes
# # from .models import User, Diagram

# # load_dotenv()

# # # Create tables
# # Base.metadata.create_all(bind=engine)

# # app = FastAPI(title="AI Collaborative Diagramming API")

# # # CORS middleware
# # app.add_middleware(
# #     CORSMiddleware,
# #     allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
# #     allow_credentials=True,
# #     allow_methods=["*"],
# #     allow_headers=["*"],
# # )

# # # Include routers
# # app.include_router(auth_routes.router, prefix="/api/auth", tags=["auth"])
# # app.include_router(diagram_routes.router, prefix="/api/diagrams", tags=["diagrams"])
# # app.include_router(websocket_routes.router, prefix="/ws", tags=["websocket"])
# # app.include_router(ai_routes.router, prefix="/api", tags=["ai"])

# # # Connection manager for WebSockets
# # manager = ConnectionManager()

# # @app.get("/")
# # async def root():
# #     return {"message": "AI Collaborative Diagramming API"}

# # @app.get("/health")
# # async def health_check():
# #     return {"status": "healthy"}

# # if __name__ == "__main__":
# #     uvicorn.run(app, host="0.0.0.0", port=8000)


# from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from fastapi.staticfiles import StaticFiles
# import json
# import asyncio
# from typing import Dict, List
# import uvicorn
# import os
# from dotenv import load_dotenv

# from .database import engine, Base, get_db
# from .websocket_manager import ConnectionManager
# from .auth import get_current_user
# from .routes import auth_routes, diagram_routes, websocket_routes, ai_routes
# from .models import User, Diagram

# load_dotenv()

# # Create tables
# Base.metadata.create_all(bind=engine)

# app = FastAPI(title="AI Collaborative Diagramming API")

# # CORS middleware
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # Include routers
# app.include_router(auth_routes.router, prefix="/api/auth", tags=["auth"])
# app.include_router(diagram_routes.router, prefix="/api/diagrams", tags=["diagrams"])
# app.include_router(websocket_routes.router, prefix="/ws", tags=["websocket"])

# # Connection manager for WebSockets
# manager = ConnectionManager()

# @app.get("/")
# async def root():
#     return {"message": "AI Collaborative Diagramming API"}

# @app.get("/health")
# async def health_check():
#     return {"status": "healthy"}

# if __name__ == "__main__":
#     uvicorn.run(app, host="0.0.0.0", port=8000)