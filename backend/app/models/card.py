from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Integer, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

from app.core.database import Base


class Card(Base):
    __tablename__ = "cards"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    profile_id = Column(UUID(as_uuid=True), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False)
    
    # Public URL slug (unique identifier for sharing)
    public_slug = Column(String(100), unique=True, index=True, nullable=False)
    
    # Card name/title for user reference
    card_name = Column(String(255), nullable=False, default="My Business Card")
    
    # Template selection
    template_id = Column(String(50), default="classic")
    
    # Design data stored as JSONB for flexibility
    # Contains: colors, fonts, layout, social links, custom fields
    design_data = Column(JSONB, default=dict)
    
    # Share metadata stored as JSONB
    # Contains: visibility settings, password protection, expiry
    share_metadata = Column(JSONB, default=dict)
    
    # Social media links stored as JSONB
    social_links = Column(JSONB, default=dict)
    
    # Card status
    is_active = Column(Boolean, default=True)
    is_public = Column(Boolean, default=True)
    
    # Analytics
    view_count = Column(Integer, default=0)
    qr_scan_count = Column(Integer, default=0)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    profile = relationship("Profile", back_populates="cards")
    
    def __repr__(self):
        return f"<Card {self.public_slug}>"


# Default design data structure
DEFAULT_DESIGN_DATA = {
    "colors": {
        "primary": "#3B82F6",
        "secondary": "#1E40AF",
        "background": "#FFFFFF",
        "text": "#1F2937",
        "accent": "#10B981"
    },
    "fonts": {
        "heading": "Inter",
        "body": "Inter"
    },
    "layout": {
        "style": "centered",
        "showAvatar": True,
        "showQRCode": True,
        "showSocialIcons": True
    },
    "customCSS": ""
}

DEFAULT_SHARE_METADATA = {
    "allowDownload": True,
    "showContactButton": True,
    "passwordProtected": False,
    "password": None,
    "expiresAt": None
}

DEFAULT_SOCIAL_LINKS = {
    "linkedin": "",
    "twitter": "",
    "facebook": "",
    "instagram": "",
    "github": "",
    "youtube": "",
    "tiktok": "",
    "website": ""
}
