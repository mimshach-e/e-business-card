import qrcode
from qrcode.image.styledpil import StyledPilImage
from qrcode.image.styles.moduledrawers import RoundedModuleDrawer, SquareModuleDrawer
from qrcode.image.styles.colormasks import SolidFillColorMask
from io import BytesIO
from PIL import Image
import base64
from typing import Optional, Tuple

from app.core.config import settings


class QRCodeService:
    """Service for generating QR codes"""
    
    @staticmethod
    def generate_qr_code(
        data: str,
        size: int = None,
        fill_color: str = "#000000",
        back_color: str = "#FFFFFF",
        style: str = "square",
        logo_path: Optional[str] = None
    ) -> BytesIO:
        """
        Generate a QR code image
        
        Args:
            data: The data to encode in the QR code
            size: Size of the QR code in pixels
            fill_color: Color of the QR code modules
            back_color: Background color
            style: Style of modules ('square' or 'rounded')
            logo_path: Optional path to a logo to embed in center
        
        Returns:
            BytesIO object containing the PNG image
        """
        size = size or settings.QR_CODE_SIZE
        
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_H if logo_path else qrcode.constants.ERROR_CORRECT_M,
            box_size=10,
            border=2,
        )
        qr.add_data(data)
        qr.make(fit=True)
        
        # Convert hex colors to RGB
        fill_rgb = QRCodeService._hex_to_rgb(fill_color)
        back_rgb = QRCodeService._hex_to_rgb(back_color)
        
        # Choose module drawer based on style
        if style == "rounded":
            module_drawer = RoundedModuleDrawer()
        else:
            module_drawer = SquareModuleDrawer()
        
        # Create styled image
        img = qr.make_image(
            image_factory=StyledPilImage,
            module_drawer=module_drawer,
            color_mask=SolidFillColorMask(
                back_color=back_rgb,
                front_color=fill_rgb
            )
        )
        
        # Convert to PIL Image for resizing
        img = img.convert("RGB")
        img = img.resize((size, size), Image.Resampling.LANCZOS)
        
        # Add logo if provided
        if logo_path:
            img = QRCodeService._add_logo(img, logo_path)
        
        # Save to BytesIO
        buffer = BytesIO()
        img.save(buffer, format="PNG", quality=95)
        buffer.seek(0)
        
        return buffer
    
    @staticmethod
    def generate_qr_code_base64(
        data: str,
        size: int = None,
        fill_color: str = "#000000",
        back_color: str = "#FFFFFF",
        style: str = "square"
    ) -> str:
        """Generate a QR code and return as base64 string"""
        buffer = QRCodeService.generate_qr_code(
            data=data,
            size=size,
            fill_color=fill_color,
            back_color=back_color,
            style=style
        )
        return base64.b64encode(buffer.getvalue()).decode("utf-8")
    
    @staticmethod
    def generate_card_qr_url(public_slug: str) -> str:
        """Generate the public URL for a card"""
        return f"{settings.PUBLIC_URL}/card/{public_slug}"
    
    @staticmethod
    def _hex_to_rgb(hex_color: str) -> Tuple[int, int, int]:
        """Convert hex color to RGB tuple"""
        hex_color = hex_color.lstrip("#")
        return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))
    
    @staticmethod
    def _add_logo(qr_image: Image.Image, logo_path: str) -> Image.Image:
        """Add a logo to the center of the QR code"""
        try:
            logo = Image.open(logo_path)
            
            # Calculate logo size (max 30% of QR code)
            qr_width, qr_height = qr_image.size
            max_logo_size = int(min(qr_width, qr_height) * 0.3)
            
            # Resize logo maintaining aspect ratio
            logo.thumbnail((max_logo_size, max_logo_size), Image.Resampling.LANCZOS)
            
            # Calculate position to center logo
            logo_pos = (
                (qr_width - logo.size[0]) // 2,
                (qr_height - logo.size[1]) // 2
            )
            
            # Create white background for logo
            bg_size = (logo.size[0] + 10, logo.size[1] + 10)
            bg_pos = (logo_pos[0] - 5, logo_pos[1] - 5)
            
            # Paste white background then logo
            white_bg = Image.new("RGB", bg_size, "white")
            qr_image.paste(white_bg, bg_pos)
            
            if logo.mode == "RGBA":
                qr_image.paste(logo, logo_pos, logo)
            else:
                qr_image.paste(logo, logo_pos)
            
            return qr_image
        except Exception:
            # Return original image if logo fails
            return qr_image


qr_service = QRCodeService()
