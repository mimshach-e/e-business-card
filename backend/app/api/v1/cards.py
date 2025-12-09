from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
import secrets
import string

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.profile import Profile
from app.models.card import Card, DEFAULT_DESIGN_DATA, DEFAULT_SHARE_METADATA, DEFAULT_SOCIAL_LINKS
from app.schemas.card import (
    CardCreate,
    CardUpdate,
    CardResponse,
    CardListResponse,
    CardPublicResponse
)

router = APIRouter(prefix="/cards", tags=["Cards"])


def generate_slug(length: int = 8) -> str:
    """Generate a unique public slug"""
    chars = string.ascii_lowercase + string.digits
    return ''.join(secrets.choice(chars) for _ in range(length))


@router.get("", response_model=List[CardListResponse])
async def list_cards(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all cards for the current user"""
    cards = db.query(Card).join(Profile).filter(
        Profile.user_id == current_user.id
    ).all()
    return cards


@router.post("", response_model=CardResponse, status_code=status.HTTP_201_CREATED)
async def create_card(
    card_data: CardCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new business card"""
    # Verify profile belongs to user
    profile = db.query(Profile).filter(
        Profile.id == card_data.profile_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )
    
    # Generate unique slug
    slug = generate_slug()
    while db.query(Card).filter(Card.public_slug == slug).first():
        slug = generate_slug()
    
    # Merge with defaults
    design_data = {**DEFAULT_DESIGN_DATA, **(card_data.design_data or {})}
    share_metadata = {**DEFAULT_SHARE_METADATA, **(card_data.share_metadata or {})}
    social_links = {**DEFAULT_SOCIAL_LINKS, **(card_data.social_links or {})}
    
    new_card = Card(
        profile_id=card_data.profile_id,
        card_name=card_data.card_name,
        template_id=card_data.template_id,
        public_slug=slug,
        design_data=design_data,
        share_metadata=share_metadata,
        social_links=social_links,
        is_public=card_data.is_public
    )
    
    db.add(new_card)
    db.commit()
    db.refresh(new_card)
    
    return new_card


@router.get("/{card_id}", response_model=CardResponse)
async def get_card(
    card_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific card"""
    card = db.query(Card).join(Profile).filter(
        Card.id == card_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    return card


@router.put("/{card_id}", response_model=CardResponse)
async def update_card(
    card_id: UUID,
    card_data: CardUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a card"""
    card = db.query(Card).join(Profile).filter(
        Card.id == card_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    # Update only provided fields
    update_data = card_data.model_dump(exclude_unset=True)
    
    # Handle nested JSONB updates
    if "design_data" in update_data and update_data["design_data"]:
        card.design_data = {**card.design_data, **update_data["design_data"]}
        del update_data["design_data"]
    
    if "share_metadata" in update_data and update_data["share_metadata"]:
        card.share_metadata = {**card.share_metadata, **update_data["share_metadata"]}
        del update_data["share_metadata"]
    
    if "social_links" in update_data and update_data["social_links"]:
        card.social_links = {**card.social_links, **update_data["social_links"]}
        del update_data["social_links"]
    
    for field, value in update_data.items():
        setattr(card, field, value)
    
    db.commit()
    db.refresh(card)
    
    return card


@router.delete("/{card_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_card(
    card_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a card"""
    card = db.query(Card).join(Profile).filter(
        Card.id == card_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    db.delete(card)
    db.commit()
    
    return None


@router.post("/{card_id}/regenerate-slug", response_model=CardResponse)
async def regenerate_slug(
    card_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Regenerate the public slug for a card"""
    card = db.query(Card).join(Profile).filter(
        Card.id == card_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    # Generate new unique slug
    new_slug = generate_slug()
    while db.query(Card).filter(Card.public_slug == new_slug).first():
        new_slug = generate_slug()
    
    card.public_slug = new_slug
    db.commit()
    db.refresh(card)
    
    return card


# Public endpoint (no auth required)
@router.get("/public/{slug}", response_model=CardPublicResponse)
async def get_public_card(
    slug: str,
    db: Session = Depends(get_db)
):
    """Get a public card by its slug"""
    card = db.query(Card).filter(
        Card.public_slug == slug,
        Card.is_active == True,
        Card.is_public == True
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    # Increment view count
    card.view_count += 1
    db.commit()
    
    # Get profile data
    profile = card.profile
    
    # Build address string
    address_parts = []
    if profile.address_line1:
        address_parts.append(profile.address_line1)
    if profile.address_line2:
        address_parts.append(profile.address_line2)
    if profile.city:
        address_parts.append(profile.city)
    if profile.state:
        address_parts.append(profile.state)
    if profile.postal_code:
        address_parts.append(profile.postal_code)
    if profile.country:
        address_parts.append(profile.country)
    
    address = ", ".join(address_parts) if address_parts else None
    
    return CardPublicResponse(
        public_slug=card.public_slug,
        card_name=card.card_name,
        template_id=card.template_id,
        design_data=card.design_data,
        social_links=card.social_links,
        share_metadata=card.share_metadata,
        name=profile.name,
        title=profile.title,
        company=profile.company,
        email=profile.email,
        phone=profile.phone,
        website=profile.website,
        bio=profile.bio,
        avatar_url=profile.avatar_url,
        address=address
    )
