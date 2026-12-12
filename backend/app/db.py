from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from .config import settings
engine=create_engine(settings.database_url,pool_pre_ping=True)
Session=sessionmaker(bind=engine,autoflush=False)
def get_db():
    db=Session()
    try: yield db
    finally: db.close()
