import os
import ssl
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./hola_gifts.db")

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
elif os.getenv("DB_SSL", "").lower() in ("1", "true", "yes") or "tidbcloud.com" in DATABASE_URL:
    connect_args = {"ssl": ssl.create_default_context()}

engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True, pool_recycle=280)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def configure_for_hyperdrive(hyperdrive):
    """Configure SQLAlchemy to use Cloudflare's Hyperdrive MySQL binding.

    Hyperdrive terminates TLS at the edge. The Worker-to-Hyperdrive connection
    therefore uses PyMySQL with TLS disabled, and NullPool avoids reusing
    sockets across Worker requests.
    """
    from urllib.parse import quote_plus
    from sqlalchemy.pool import NullPool

    global engine

    user = quote_plus(str(hyperdrive.user))
    password = quote_plus(str(hyperdrive.password))
    host = str(hyperdrive.host)
    port = int(hyperdrive.port)
    database = quote_plus(str(hyperdrive.database))
    url = f"mysql+pymysql://{user}:{password}@{host}:{port}/{database}"

    engine = create_engine(
        url,
        connect_args={"ssl_disabled": True},
        poolclass=NullPool,
        pool_pre_ping=False,
    )
    SessionLocal.configure(bind=engine)
    return engine
