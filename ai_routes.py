from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

router = APIRouter()

class Node(BaseModel):
    id: str
    type: Optional[str] = "default"
    x: float
    y: float
    width: Optional[float] = 100
    height: Optional[float] = 100
    data: Optional[Dict[str, Any]] = {}

class Edge(BaseModel):
    id: str
    source: str
    target: str
    type: Optional[str] = "default"

class DiagramData(BaseModel):
    nodes: List[Node]
    edges: List[Edge]

@router.post("/ai-clean")
async def ai_clean(diagram: DiagramData):
    try:
        print(f"Received {len(diagram.nodes)} nodes and {len(diagram.edges)} edges")
        
        # AI Cleaning Logic - Snap to grid and remove duplicates
        grid_size = 20
        cleaned_nodes = []
        seen_ids = set()
        
        for node in diagram.nodes:
            if node.id not in seen_ids:
                # Snap to grid
                cleaned_node = Node(
                    id=node.id,
                    type=node.type,
                    x=round(node.x / grid_size) * grid_size,
                    y=round(node.y / grid_size) * grid_size,
                    width=node.width,
                    height=node.height,
                    data=node.data
                )
                cleaned_nodes.append(cleaned_node)
                seen_ids.add(node.id)
        
        # Clean edges - remove duplicates
        cleaned_edges = []
        seen_edge_ids = set()
        
        for edge in diagram.edges:
            if edge.id not in seen_edge_ids:
                cleaned_edges.append(edge)
                seen_edge_ids.add(edge.id)
        
        return {
            "status": "success", 
            "message": f"Cleaned {len(cleaned_nodes)} nodes and {len(cleaned_edges)} edges",
            "cleaned_content": {
                "nodes": [node.dict() for node in cleaned_nodes],
                "edges": [edge.dict() for edge in cleaned_edges]
            }
        }

    except Exception as e:
        print(f"Error in ai_clean: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI cleaning failed: {str(e)}")