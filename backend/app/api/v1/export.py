from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.user import User
from app.models.profile import Profile
from app.models.card import Card
from app.services.qr_service import qr_service
from app.services.export_service import export_service

router = APIRouter(prefix="/export", tags=["Export"])


@router.get("/qr/{card_id}")
async def get_qr_code(
    card_id: UUID,
    size: int = Query(default=300, ge=100, le=1000),
    fill_color: str = Query(default=None),
    back_color: str = Query(default="#FFFFFF"),
    style: str = Query(default="square", regex="^(square|rounded)$"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate and download QR code for a card"""
    card = db.query(Card).join(Profile).filter(
        Card.id == card_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    # Use card's primary color if not specified
    if fill_color is None:
        fill_color = card.design_data.get("colors", {}).get("primary", "#000000")
    
    # Generate QR code
    qr_url = qr_service.generate_card_qr_url(card.public_slug)
    qr_buffer = qr_service.generate_qr_code(
        data=qr_url,
        size=size,
        fill_color=fill_color,
        back_color=back_color,
        style=style
    )
    
    return StreamingResponse(
        qr_buffer,
        media_type="image/png",
        headers={
            "Content-Disposition": f"attachment; filename=qr-{card.public_slug}.png"
        }
    )


@router.get("/qr/public/{slug}")
async def get_public_qr_code(
    slug: str,
    size: int = Query(default=300, ge=100, le=1000),
    db: Session = Depends(get_db)
):
    """Generate QR code for a public card (no auth required)"""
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
    
    # Increment QR scan count
    card.qr_scan_count += 1
    db.commit()
    
    # Generate QR code
    qr_url = qr_service.generate_card_qr_url(card.public_slug)
    fill_color = card.design_data.get("colors", {}).get("primary", "#000000")
    
    qr_buffer = qr_service.generate_qr_code(
        data=qr_url,
        size=size,
        fill_color=fill_color
    )
    
    return StreamingResponse(
        qr_buffer,
        media_type="image/png"
    )


@router.get("/pdf/{card_id}")
async def export_pdf(
    card_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Export card as PDF"""
    card = db.query(Card).join(Profile).filter(
        Card.id == card_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    try:
        pdf_buffer = export_service.generate_pdf(card, card.profile)
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=card-{card.public_slug}.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate PDF: {str(e)}"
        )


@router.get("/png/{card_id}")
async def export_png(
    card_id: UUID,
    width: int = Query(default=400, ge=200, le=1200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Export card as PNG image"""
    card = db.query(Card).join(Profile).filter(
        Card.id == card_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    try:
        png_buffer = export_service.generate_png(card, card.profile, width=width)
        
        return StreamingResponse(
            png_buffer,
            media_type="image/png",
            headers={
                "Content-Disposition": f"attachment; filename=card-{card.public_slug}.png"
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate PNG: {str(e)}"
        )


@router.get("/html/{card_id}")
async def export_html(
    card_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Export card as HTML"""
    card = db.query(Card).join(Profile).filter(
        Card.id == card_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    html_content = export_service.generate_card_html(card, card.profile)
    
    return StreamingResponse(
        iter([html_content]),
        media_type="text/html",
        headers={
            "Content-Disposition": f"attachment; filename=card-{card.public_slug}.html"
        }
    )


@router.get("/vcard/{card_id}")
async def export_vcard(
    card_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Export card as vCard (.vcf) for contact import"""
    card = db.query(Card).join(Profile).filter(
        Card.id == card_id,
        Profile.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found"
        )
    
    profile = card.profile
    
    # Build vCard content
    vcard_lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        f"FN:{profile.name}",
    ]
    
    if profile.title:
        vcard_lines.append(f"TITLE:{profile.title}")
    
    if profile.company:
        vcard_lines.append(f"ORG:{profile.company}")
    
    if profile.email:
        vcard_lines.append(f"EMAIL:{profile.email}")
    
    if profile.phone:
        vcard_lines.append(f"TEL:{profile.phone}")
    
    if profile.website:
        vcard_lines.append(f"URL:{profile.website}")
    
    # Address
    if any([profile.address_line1, profile.city, profile.state, profile.postal_code, profile.country]):
        addr = f"ADR:;;{profile.address_line1 or ''};{profile.city or ''};{profile.state or ''};{profile.postal_code or ''};{profile.country or ''}"
        vcard_lines.append(addr)
    
    if profile.bio:
        vcard_lines.append(f"NOTE:{profile.bio}")
    
    # Add card URL
    card_url = qr_service.generate_card_qr_url(card.public_slug)
    vcard_lines.append(f"URL:{card_url}")
    
    vcard_lines.append("END:VCARD")
    
    vcard_content = "\r\n".join(vcard_lines)
    
    return StreamingResponse(
        iter([vcard_content]),
        media_type="text/vcard",
        headers={
            "Content-Disposition": f"attachment; filename={profile.name.replace(' ', '_')}.vcf"
        }
    )
