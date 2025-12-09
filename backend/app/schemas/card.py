from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime
from uuid import UUID


class DesignColors(BaseModel):
    primary: str = "#3B82F6"
    secondary: str = "#1E40AF"
    background: str = "#FFFFFF"
    text: str = "#1F2937"
    accent: str = "#10B981"


class DesignFonts(BaseModel):
    heading: str = "Inter"
    body: str = "Inter"


class DesignLayout(BaseModel):
    style: str = "centered"
    showAvatar: bool = True
    showQRCode: bool = True
    showSocialIcons: bool = True


class DesignData(BaseModel):
    colors: DesignColors = DesignColors()
    fonts: DesignFonts = DesignFonts()
    layout: DesignLayout = DesignLayout()
    customCSS: str = ""


class ShareMetadata(BaseModel):
    allowDownload: bool = True
    showContactButton: bool = True
    passwordProtected: bool = False
    password: Optional[str] = None
    expiresAt: Optional[datetime] = None


class SocialLinks(BaseModel):
    linkedin: str = ""
    twitter: str = ""
    facebook: str = ""
    instagram: str = ""
    github: str = ""
    youtube: str = ""
    tiktok: str = ""
    website: str = ""


class CardBase(BaseModel):
    card_name: str = Field(default="My Business Card", max_length=255)
    template_id: str = Field(default="classic", max_length=50)
    is_public: bool = True


class CardCreate(CardBase):
    profile_id: UUID
    design_data: Optional[Dict[str, Any]] = None
    share_metadata: Optional[Dict[str, Any]] = None
    social_links: Optional[Dict[str, str]] = None


class CardUpdate(BaseModel):
    card_name: Optional[str] = Field(None, max_length=255)
    template_id: Optional[str] = Field(None, max_length=50)
    design_data: Optional[Dict[str, Any]] = None
    share_metadata: Optional[Dict[str, Any]] = None
    social_links: Optional[Dict[str, str]] = None
    is_public: Optional[bool] = None
    is_active: Optional[bool] = None


class CardResponse(CardBase):
    id: UUID
    profile_id: UUID
    public_slug: str
    design_data: Dict[str, Any]
    share_metadata: Dict[str, Any]
    social_links: Dict[str, str]
    is_active: bool
    view_count: int
    qr_scan_count: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CardListResponse(BaseModel):
    id: UUID
    card_name: str
    public_slug: str
    template_id: str
    is_active: bool
    is_public: bool
    view_count: int
    created_at: datetime

    class Config:
        from_attributes = True


class CardPublicResponse(BaseModel):
    """Response for public card viewing"""
    public_slug: str
    card_name: str
    template_id: str
    design_data: Dict[str, Any]
    social_links: Dict[str, str]
    share_metadata: Dict[str, Any]
    
    # Profile data (flattened for public view)
    name: str
    title: Optional[str] = None
    company: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    address: Optional[str] = None

    class Config:
        from_attributes = True
