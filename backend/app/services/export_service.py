from io import BytesIO
from typing import Optional
import os

from app.models.card import Card
from app.models.profile import Profile
from app.services.qr_service import qr_service
from app.core.config import settings


class ExportService:
    """Service for exporting cards to various formats"""
    
    # Card templates as HTML
    TEMPLATES = {
        "classic": """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                
                * {{ margin: 0; padding: 0; box-sizing: border-box; }}
                
                body {{
                    font-family: '{font_body}', sans-serif;
                    background: {bg_color};
                    color: {text_color};
                }}
                
                .card {{
                    width: 400px;
                    padding: 40px;
                    background: white;
                    border-radius: 16px;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                }}
                
                .header {{
                    text-align: center;
                    margin-bottom: 24px;
                }}
                
                .avatar {{
                    width: 100px;
                    height: 100px;
                    border-radius: 50%;
                    object-fit: cover;
                    border: 4px solid {primary_color};
                    margin-bottom: 16px;
                }}
                
                .name {{
                    font-family: '{font_heading}', sans-serif;
                    font-size: 24px;
                    font-weight: 700;
                    color: {text_color};
                    margin-bottom: 4px;
                }}
                
                .title {{
                    font-size: 16px;
                    color: {secondary_color};
                    margin-bottom: 4px;
                }}
                
                .company {{
                    font-size: 14px;
                    color: #6B7280;
                }}
                
                .divider {{
                    height: 1px;
                    background: #E5E7EB;
                    margin: 24px 0;
                }}
                
                .contact-item {{
                    display: flex;
                    align-items: center;
                    margin-bottom: 12px;
                    font-size: 14px;
                }}
                
                .contact-icon {{
                    width: 20px;
                    height: 20px;
                    margin-right: 12px;
                    color: {primary_color};
                }}
                
                .social-links {{
                    display: flex;
                    justify-content: center;
                    gap: 12px;
                    margin-top: 24px;
                }}
                
                .social-link {{
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    background: {primary_color};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    text-decoration: none;
                }}
                
                .qr-section {{
                    text-align: center;
                    margin-top: 24px;
                }}
                
                .qr-code {{
                    width: 120px;
                    height: 120px;
                }}
                
                .bio {{
                    font-size: 14px;
                    line-height: 1.6;
                    color: #4B5563;
                    text-align: center;
                    margin-top: 16px;
                }}
            </style>
        </head>
        <body>
            <div class="card">
                <div class="header">
                    {avatar_html}
                    <h1 class="name">{name}</h1>
                    {title_html}
                    {company_html}
                </div>
                
                <div class="divider"></div>
                
                <div class="contact-info">
                    {email_html}
                    {phone_html}
                    {website_html}
                    {address_html}
                </div>
                
                {bio_html}
                
                {social_html}
                
                {qr_html}
            </div>
        </body>
        </html>
        """,
        
        "modern": """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                
                * {{ margin: 0; padding: 0; box-sizing: border-box; }}
                
                body {{
                    font-family: '{font_body}', sans-serif;
                }}
                
                .card {{
                    width: 400px;
                    background: linear-gradient(135deg, {primary_color} 0%, {secondary_color} 100%);
                    border-radius: 20px;
                    overflow: hidden;
                }}
                
                .header {{
                    padding: 40px;
                    text-align: center;
                    color: white;
                }}
                
                .avatar {{
                    width: 120px;
                    height: 120px;
                    border-radius: 50%;
                    object-fit: cover;
                    border: 4px solid rgba(255,255,255,0.3);
                    margin-bottom: 20px;
                }}
                
                .name {{
                    font-family: '{font_heading}', sans-serif;
                    font-size: 28px;
                    font-weight: 700;
                    margin-bottom: 8px;
                }}
                
                .title {{
                    font-size: 16px;
                    opacity: 0.9;
                }}
                
                .content {{
                    background: white;
                    padding: 30px;
                    border-radius: 20px 20px 0 0;
                    margin-top: -20px;
                }}
                
                .contact-item {{
                    display: flex;
                    align-items: center;
                    padding: 12px 0;
                    border-bottom: 1px solid #F3F4F6;
                    font-size: 14px;
                    color: {text_color};
                }}
                
                .contact-item:last-child {{
                    border-bottom: none;
                }}
                
                .contact-icon {{
                    width: 40px;
                    height: 40px;
                    border-radius: 10px;
                    background: {bg_color};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-right: 16px;
                    color: {primary_color};
                }}
                
                .qr-section {{
                    text-align: center;
                    padding-top: 20px;
                }}
                
                .qr-code {{
                    width: 100px;
                    height: 100px;
                }}
            </style>
        </head>
        <body>
            <div class="card">
                <div class="header">
                    {avatar_html}
                    <h1 class="name">{name}</h1>
                    {title_html}
                </div>
                <div class="content">
                    {email_html}
                    {phone_html}
                    {website_html}
                    {qr_html}
                </div>
            </div>
        </body>
        </html>
        """,
        
        "minimal": """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                
                * {{ margin: 0; padding: 0; box-sizing: border-box; }}
                
                body {{
                    font-family: '{font_body}', sans-serif;
                    background: {bg_color};
                }}
                
                .card {{
                    width: 400px;
                    padding: 50px;
                    background: white;
                }}
                
                .name {{
                    font-family: '{font_heading}', sans-serif;
                    font-size: 32px;
                    font-weight: 700;
                    color: {text_color};
                    margin-bottom: 8px;
                }}
                
                .title {{
                    font-size: 18px;
                    color: {primary_color};
                    margin-bottom: 30px;
                }}
                
                .contact-item {{
                    font-size: 14px;
                    color: #6B7280;
                    margin-bottom: 8px;
                }}
                
                .contact-item a {{
                    color: {primary_color};
                    text-decoration: none;
                }}
                
                .qr-section {{
                    margin-top: 30px;
                }}
                
                .qr-code {{
                    width: 80px;
                    height: 80px;
                }}
            </style>
        </head>
        <body>
            <div class="card">
                <h1 class="name">{name}</h1>
                {title_html}
                <div class="contact-info">
                    {email_html}
                    {phone_html}
                    {website_html}
                </div>
                {qr_html}
            </div>
        </body>
        </html>
        """
    }
    
    @staticmethod
    def generate_card_html(card: Card, profile: Profile, include_qr: bool = True) -> str:
        """Generate HTML for a card"""
        design = card.design_data
        colors = design.get("colors", {})
        fonts = design.get("fonts", {})
        layout = design.get("layout", {})
        
        # Get template
        template = ExportService.TEMPLATES.get(card.template_id, ExportService.TEMPLATES["classic"])
        
        # Build avatar HTML
        avatar_html = ""
        if layout.get("showAvatar", True) and profile.avatar_url:
            avatar_html = f'<img class="avatar" src="{profile.avatar_url}" alt="{profile.name}">'
        
        # Build contact HTML
        email_html = f'<div class="contact-item">📧 {profile.email}</div>' if profile.email else ""
        phone_html = f'<div class="contact-item">📱 {profile.phone}</div>' if profile.phone else ""
        website_html = f'<div class="contact-item">🌐 {profile.website}</div>' if profile.website else ""
        
        # Build address
        address_parts = []
        if profile.address_line1:
            address_parts.append(profile.address_line1)
        if profile.city:
            address_parts.append(profile.city)
        if profile.country:
            address_parts.append(profile.country)
        address = ", ".join(address_parts)
        address_html = f'<div class="contact-item">📍 {address}</div>' if address else ""
        
        # Build title/company HTML
        title_html = f'<p class="title">{profile.title}</p>' if profile.title else ""
        company_html = f'<p class="company">{profile.company}</p>' if profile.company else ""
        
        # Build bio HTML
        bio_html = f'<p class="bio">{profile.bio}</p>' if profile.bio else ""
        
        # Build social links HTML
        social_html = ""
        if layout.get("showSocialIcons", True) and card.social_links:
            links = []
            for platform, url in card.social_links.items():
                if url:
                    links.append(f'<a href="{url}" class="social-link">{platform[0].upper()}</a>')
            if links:
                social_html = f'<div class="social-links">{"".join(links)}</div>'
        
        # Build QR code HTML
        qr_html = ""
        if include_qr and layout.get("showQRCode", True):
            qr_url = qr_service.generate_card_qr_url(card.public_slug)
            qr_base64 = qr_service.generate_qr_code_base64(
                qr_url,
                fill_color=colors.get("primary", "#000000")
            )
            qr_html = f'''
            <div class="qr-section">
                <img class="qr-code" src="data:image/png;base64,{qr_base64}" alt="QR Code">
            </div>
            '''
        
        # Format template
        html = template.format(
            name=profile.name,
            avatar_html=avatar_html,
            title_html=title_html,
            company_html=company_html,
            email_html=email_html,
            phone_html=phone_html,
            website_html=website_html,
            address_html=address_html,
            bio_html=bio_html,
            social_html=social_html,
            qr_html=qr_html,
            primary_color=colors.get("primary", "#3B82F6"),
            secondary_color=colors.get("secondary", "#1E40AF"),
            bg_color=colors.get("background", "#FFFFFF"),
            text_color=colors.get("text", "#1F2937"),
            accent_color=colors.get("accent", "#10B981"),
            font_heading=fonts.get("heading", "Inter"),
            font_body=fonts.get("body", "Inter")
        )
        
        return html
    
    @staticmethod
    def generate_pdf(card: Card, profile: Profile) -> BytesIO:
        """Generate PDF from card"""
        try:
            from weasyprint import HTML
            
            html_content = ExportService.generate_card_html(card, profile)
            
            buffer = BytesIO()
            HTML(string=html_content).write_pdf(buffer)
            buffer.seek(0)
            
            return buffer
        except ImportError:
            raise Exception("WeasyPrint is not installed. PDF generation unavailable.")
    
    @staticmethod
    def generate_png(card: Card, profile: Profile, width: int = 400) -> BytesIO:
        """Generate PNG image from card"""
        try:
            from weasyprint import HTML
            from PIL import Image
            import io
            
            html_content = ExportService.generate_card_html(card, profile)
            
            # Generate PNG using WeasyPrint
            png_buffer = BytesIO()
            HTML(string=html_content).write_png(png_buffer)
            png_buffer.seek(0)
            
            # Optionally resize
            img = Image.open(png_buffer)
            if img.width != width:
                ratio = width / img.width
                new_height = int(img.height * ratio)
                img = img.resize((width, new_height), Image.Resampling.LANCZOS)
            
            output = BytesIO()
            img.save(output, format="PNG", quality=95)
            output.seek(0)
            
            return output
        except ImportError:
            raise Exception("WeasyPrint or Pillow is not installed. PNG generation unavailable.")


export_service = ExportService()
