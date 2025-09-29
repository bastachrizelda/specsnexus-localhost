# app/routes/officers.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import timedelta

from app import models, schemas
from app.database import SessionLocal
from app.auth_utils import create_access_token

router = APIRouter(prefix="/auth/officer", tags=["Officers"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=list)
def get_officers(db: Session = Depends(get_db)):
    officers = db.query(models.Officer).all()
    return [
        {
            "id": officer.id,
            "email": officer.email,
            "full_name": officer.full_name,
            "position": officer.position,
        }
        for officer in officers
    ]

@router.post("/login", response_model=dict)
def officer_login(officer_login: schemas.OfficerLoginSchema, db: Session = Depends(get_db)):
    db_officer = db.query(models.Officer).filter(
        models.Officer.email == officer_login.email
    ).first()

    # WARNING: plain-text password comparison below is insecure.
    # If you store hashed passwords, replace this with a proper verify_password() call.
    if not db_officer or db_officer.password != officer_login.password:
        raise HTTPException(status_code=400, detail="Invalid credentials")

    access_token_expires = timedelta(minutes=30)
    access_token = create_access_token(
        data={"sub": str(db_officer.id), "role": "officer"},
        expires_delta=access_token_expires,
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "officer": {
            "id": db_officer.id,
            "email": db_officer.email,
            "full_name": db_officer.full_name,
            "position": db_officer.position,
        }
    }

@router.get("/dashboard")
def officer_dashboard():
    return {"message": "Officer dashboard data"}
