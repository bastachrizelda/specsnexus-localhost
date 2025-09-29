# app/database.py
import os
import logging
from urllib.parse import urlparse, quote_plus
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Read DATABASE_URL from environment
DATABASE_URL_RAW = os.getenv("DATABASE_URL")
if not DATABASE_URL_RAW:
    logger.error("DATABASE_URL environment variable is not set")
    raise ValueError("DATABASE_URL environment variable is not set")

# Sanitize logging so we don't print secrets
def _sanitize_url_for_logs(raw_url: str) -> str:
    try:
        p = urlparse(raw_url)
        user = p.username or "user"
        host = p.hostname or "host"
        port = p.port or 3306
        db = p.path.lstrip("/") or "db"
        return f"{p.scheme}://{user}:*****@{host}:{port}/{db}"
    except Exception:
        return "DATABASE_URL(<invalid>)"

logger.info("Using database url: %s", _sanitize_url_for_logs(DATABASE_URL_RAW))

# Parse and normalize
p = urlparse(DATABASE_URL_RAW)

# If scheme is exactly "mysql" swap to use pymysql driver for SQLAlchemy.
scheme = p.scheme
if scheme == "mysql":
    scheme = "mysql+pymysql"

# fallback hostname/port/dbname checks
hostname = p.hostname or "127.0.0.1"
port = p.port or 3306
dbname = p.path.lstrip("/") if p.path and p.path != "/" else None
if not dbname:
    raise ValueError("DATABASE_URL missing database name (path)")

# quote username/password if present
username = quote_plus(p.username) if p.username else ""
password = quote_plus(p.password) if p.password else ""

# rebuild safe connection string
auth = f"{username}:{password}@" if username or password else ""
query = f"?{p.query}" if p.query else ""
DATABASE_URL = f"{scheme}://{auth}{hostname}:{port}/{dbname}{query}"

# Create engine and session
try:
    is_production = os.environ.get("ENVIRONMENT") == "production"
    if is_production:
        engine = create_engine(DATABASE_URL, pool_recycle=300, pool_pre_ping=True)
    else:
        # dev: keep defaults but still enable pre_ping to be resilient
        engine = create_engine(DATABASE_URL, pool_pre_ping=True)

    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base = declarative_base()

    logger.info("SQLAlchemy engine created successfully.")
except Exception as e:
    logger.exception("Error initializing database engine: %s", e)
    raise

# optional: quick connection test (call during startup)
def test_connection(timeout_seconds: int = 5) -> bool:
    try:
        with engine.connect() as conn:
            # lightweight test
            conn.execute(text("SELECT 1"))
        logger.info("Database connection test succeeded.")
        return True
    except Exception as e:
        logger.error("Database connection test failed: %s", e)
        return False

# Dependency for FastAPI to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
