from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from database import Base


class Portfolio(Base):
    __tablename__ = "portfolios"

    id = Column(Integer, primary_key=True, index=True)

    # Unique public URL identifier
    slug = Column(String(150), unique=True, index=True, nullable=False)

    # Portfolio owner's name
    name = Column(String(200), nullable=False)

    # Complete portfolio information stored as JSON text
    portfolio_data = Column(Text, nullable=False)

    # Selected portfolio template
    template = Column(String(50), default="modern")

    # Publication status
    is_published = Column(Integer, default=0)

    # Created and updated timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )