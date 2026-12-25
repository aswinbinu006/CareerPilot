"""Backend startup settings. Importing this module alone does no I/O."""
import os
from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field, model_validator


class Settings(BaseModel):
    model_config = ConfigDict(frozen=True)
    test_root: Path | None = None
    signing_key: str = Field(default="", repr=False)
    offline: bool = False
    groq_key: str = Field(default="", repr=False)
    tavily_key: str = Field(default="", repr=False)
    model_name: str = "llama-3.3-70b-versatile"

    @model_validator(mode="after")
    def validate_test_mode(self):
        if self.test_root is not None:
            if not self.offline or self.groq_key or self.tavily_key or len(self.signing_key) < 32:
                raise ValueError("Isolated settings require offline providers and a test key")
            self.database_path()
        return self

    def database_path(self, explicit=None) -> str:
        path = os.getenv("DATABASE_PATH") if explicit is None else explicit
        if self.test_root is not None:
            expected = self.test_root / "test.db"
            if (not path or not self.test_root.is_dir()
                    or Path(path) != expected or expected.resolve() != expected
                    or expected.is_symlink() or (expected.exists() and expected.stat().st_nlink != 1)):
                raise RuntimeError("Refusing SQLite path outside the active test database")
            return str(expected)
        if explicit is not None:
            return str(explicit)
        return str(Path(__file__).resolve().parent / (path or "career_guidance.db"))


_test_settings: Settings | None = None


def load_settings(*, api=False):
    if _test_settings is not None:
        _test_settings.database_path()
        return _test_settings
    # The isolation harness supplies a validated Settings object before import.
    if os.getenv("CAREERPILOT_TESTING"):
        raise RuntimeError("Testing requires the isolated test context")
    try:
        from dotenv import load_dotenv
    except ImportError:
        if api:
            raise
    else:
        env_file = Path(__file__).with_name(".env")
        if env_file.exists():
            load_dotenv(dotenv_path=env_file, override=api)
        else:
            load_dotenv()
    return Settings(
        signing_key=os.getenv("JWT_SECRET", "").strip() if api else "",
        offline=os.getenv("OFFLINE_MODE", "").lower() in ("true", "1", "yes"),
        groq_key=os.getenv("GROQ_API_KEY", "").strip(),
        tavily_key=os.getenv("TAVILY_API_KEY", "").strip(),
        model_name=os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
    )
