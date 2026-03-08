from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.orm import declarative_base
from datetime import datetime
from pydantic import BaseModel

Base = declarative_base()

class TransactionRecord(Base):
    __tablename__ = "transaction_records"

    id = Column(Integer, primary_key=True, autoincrement=True)
    amount = Column(Float, nullable=False)
    category = Column(String)
    description = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)


class CategoryThreshold(Base):
    __tablename__ = "category_thresholds"

    id = Column(Integer, primary_key=True, autoincrement=True)
    category = Column(String, unique=True, nullable=False)
    amount = Column(Float, nullable=False)


# -------- Pydantic Schemas --------

class TransactionCreate(BaseModel):
    amount: float
    category: str | None = None
    description: str | None = None


class TransactionUpdate(BaseModel):
    amount: float | None = None
    category: str | None = None
    description: str | None = None


class TransactionOut(BaseModel):
    id: int
    amount: float
    category: str | None
    description: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class ThresholdCreate(BaseModel):
    category: str
    amount: float


class ThresholdOut(BaseModel):
    category: str
    amount: float

    class Config:
        from_attributes = True

