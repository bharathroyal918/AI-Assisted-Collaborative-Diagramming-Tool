from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
import json

from ..database import get_db
from ..models import User, Diagram
from ..auth import get_current_user
from ..ai_service import ai_service

router = APIRouter()

class DiagramCreate(BaseModel):
    title: str
    content: dict
    is_public: bool = False

class DiagramResponse(BaseModel):
    id: int
    title: str
    content: dict
    is_public: bool
    created_at: str
    updated_at: str

class AICleanRequest(BaseModel):
    canvas_data: dict

@router.post("/", response_model=DiagramResponse)
async def create_diagram(
    diagram: DiagramCreate, 
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_diagram = Diagram(
        title=diagram.title,
        content=json.dumps(diagram.content),
        is_public=diagram.is_public,
        owner_id=current_user.id
    )
    
    db.add(db_diagram)
    db.commit()
    db.refresh(db_diagram)
    
    return DiagramResponse(
        id=db_diagram.id,
        title=db_diagram.title,
        content=json.loads(db_diagram.content),
        is_public=db_diagram.is_public,
        created_at=db_diagram.created_at.isoformat(),
        updated_at=db_diagram.updated_at.isoformat()
    )

@router.get("/", response_model=List[DiagramResponse])
async def get_user_diagrams(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    diagrams = db.query(Diagram).filter(Diagram.owner_id == current_user.id).all()
    
    return [
        DiagramResponse(
            id=d.id,
            title=d.title,
            content=json.loads(d.content),
            is_public=d.is_public,
            created_at=d.created_at.isoformat(),
            updated_at=d.updated_at.isoformat()
        )
        for d in diagrams
    ]

@router.post("/ai-clean")
async def ai_clean_diagram(
    request: AICleanRequest,
    current_user: User = Depends(get_current_user)
):
    try:
        cleaned_data = await ai_service.clean_diagram(request.canvas_data)
        return cleaned_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/ai-analyze-image")
async def ai_analyze_image(
    image_data: dict,
    current_user: User = Depends(get_current_user)
):
    try:
        analysis = await ai_service.analyze_diagram_image(image_data.get("image"))
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))