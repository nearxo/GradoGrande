from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DB_PATH: str = "../negocio_global.db"
    OLLAMA_URL: str = "http://127.0.0.1:11434"
    OLLAMA_MODEL: str = "qwen3"
    FRONTEND_ORIGIN: str = "http://localhost:5173"

    @property
    def absolute_db_path(self) -> Path:
        path = Path(self.DB_PATH)
        if not path.is_absolute():
            path = Path(__file__).resolve().parent.parent / path
        return path

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()