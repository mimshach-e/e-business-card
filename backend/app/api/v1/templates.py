from fastapi import APIRouter, HTTPException, status
import json
import os
from typing import List, Dict, Any

router = APIRouter(prefix="/templates", tags=["Templates"])

# Path to templates directory
TEMPLATES_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "templates")

@router.get("", response_model=List[Dict[str, Any]])
async def get_templates():
    """Get all available card templates"""
    templates = []
    
    try:
        # List all JSON files in templates directory
        for filename in os.listdir(TEMPLATES_DIR):
            if filename.endswith('.json'):
                filepath = os.path.join(TEMPLATES_DIR, filename)
                with open(filepath, 'r') as f:
                    template = json.load(f)
                    templates.append(template)
    except FileNotFoundError:
        # If templates directory doesn't exist, return empty list
        pass
    
    return templates

@router.get("/{template_id}", response_model=Dict[str, Any])
async def get_template(template_id: str):
    """Get a specific template by ID"""
    filepath = os.path.join(TEMPLATES_DIR, f"{template_id}.json")
    
    try:
        with open(filepath, 'r') as f:
            template = json.load(f)
            return template
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Template '{template_id}' not found"
        )

@router.get("/{template_id}/preview")
async def get_template_preview(template_id: str):
    """Get template preview data"""
    template = await get_template(template_id)
    
    # Return only preview-relevant data
    return {
        "id": template["id"],
        "name": template["name"],
        "description": template["description"],
        "preview": template.get("preview", {}),
        "category": template.get("category", "business"),
        "is_premium": template.get("is_premium", False)
    }
