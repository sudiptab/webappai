import os
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "../../.env"))

class Settings:
    PROJECT_NAME: str = "ForecastIQ"
    API_V1_STR:   str = "/api"
    SECRET_KEY:   str = os.getenv("SECRET_KEY", "supersecretkey")  # change in production
    ALGORITHM:    str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8

    # Database
    SQLALCHEMY_DATABASE_URI: str = os.getenv("SQLALCHEMY_DATABASE_URI", "sqlite:///./forecastiq.db")

settings = Settings()
