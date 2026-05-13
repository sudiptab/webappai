from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "ForecastIQ"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = "supersecretkey"  # change in production
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8

    # Database
    SQLALCHEMY_DATABASE_URI: str = "sqlite:///./forecastiq.db"

    # LLM Settings
    LLM_PROVIDER: str = "openai"  # or "gemini"
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
