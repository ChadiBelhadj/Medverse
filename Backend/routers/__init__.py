from .auth import router as auth_router
from .images import router as images_router
from .ai import router as ai_router
from .patients import router as patients_router
from .reports import router as reports_router
from .doctor import router as doctor_router
from .researcher import router as researcher_router

__all__ = ["auth_router", "images_router", "ai_router", "patients_router", "reports_router", "doctor_router", "researcher_router"] 