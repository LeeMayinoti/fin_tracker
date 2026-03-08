"""AgentOS"""

from pathlib import Path
from agents.insights_agent import agent as insights_agent
from agno.os import AgentOS
from db.session import get_db, SessionLocal
from fastapi import FastAPI, HTTPException, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from db.models import TransactionRecord, TransactionCreate, TransactionOut, TransactionUpdate, CategoryThreshold, ThresholdCreate, ThresholdOut


os_config_path = str(Path(__file__).parent.parent.joinpath("config.yaml"))


app = FastAPI(title="AgentOS + Transactions")

@app.post("/transactions", response_model=TransactionOut)
def create_transaction(txn: TransactionCreate, db: Session = Depends(get_db)):
    record = TransactionRecord(**txn.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

@app.get("/transactions", response_model=list[TransactionOut])
def get_transactions(db: Session = Depends(get_db)):
    return db.query(TransactionRecord).all()

@app.get("/transactions/{transaction_id}", response_model=TransactionOut)
def get_transaction(transaction_id: int, db: Session = Depends(get_db)):
    record = db.query(TransactionRecord).filter(TransactionRecord.id == transaction_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return record

@app.put("/transactions/{transaction_id}", response_model=TransactionOut)
def update_transaction(transaction_id: int, txn: TransactionUpdate, db: Session = Depends(get_db)):
    record = db.query(TransactionRecord).filter(TransactionRecord.id == transaction_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    update_data = txn.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(record, key, value)
    
    db.commit()
    db.refresh(record)
    return record

@app.delete("/transactions/{transaction_id}")
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    record = db.query(TransactionRecord).filter(TransactionRecord.id == transaction_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    db.delete(record)
    db.commit()
    db.delete(record)
    db.commit()
    return {"message": "Transaction deleted successfully"}


@app.get("/thresholds", response_model=list[ThresholdOut])
def get_thresholds(db: Session = Depends(get_db)):
    return db.query(CategoryThreshold).all()


@app.post("/thresholds", response_model=ThresholdOut)
def set_threshold(limit: ThresholdCreate, db: Session = Depends(get_db)):
    # Check if exists
    existing = db.query(CategoryThreshold).filter(CategoryThreshold.category == limit.category).first()
    if existing:
        existing.amount = limit.amount
        db.commit()
        db.refresh(existing)
        return existing
    
    new_threshold = CategoryThreshold(**limit.model_dump())
    db.add(new_threshold)
    db.commit()
    db.refresh(new_threshold)
    return new_threshold



@app.get("/insights")
def get_advisor_insights():
    # Trigger the agent to look at the data and give a pro-active insight
    response = insights_agent.run("Analyze the current spending, velocity, and thresholds. Provide a pro-active insight for the dashboard. Keep it under 2 sentences.")
    return {"insight": response.content}


# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")


# Create the AgentOS

agent_os = AgentOS(
    id="agentos-docker",
    agents=[insights_agent],
     base_app=app,  # Register the insights agent

    # Configuration for the AgentOS
    config=os_config_path,
)
app = agent_os.get_app()

@app.get("/")
def read_index():
    return FileResponse("static/index.html")


if __name__ == "__main__":
    # Serve the application
    agent_os.serve(app="app.main:app", reload=False,port=8000)