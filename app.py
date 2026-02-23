from flask import Flask, request, jsonify
from flask_cors import CORS
from sqlalchemy import create_engine, Column, Integer, Float, String, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import pandas as pd  # For summaries

app = Flask(__name__)
CORS(app)  # Allow frontend cross-origin

# Database setup
engine = create_engine('sqlite:///transactions.db')
Base = declarative_base()
Session = sessionmaker(bind=engine)

class Transaction(Base):
    __tablename__ = 'transactions'
    id = Column(Integer, primary_key=True)
    amount = Column(Float, nullable=False)
    date = Column(DateTime, nullable=False)
    category = Column(String, nullable=False)

Base.metadata.create_all(engine)

@app.route('/')
def home():
    return "NamFin Expense Tracker API"

if __name__ == '__main__':
    app.run(debug=True)