"""Disposable loopback API for Playwright. Run only in a fresh interpreter."""
if __name__ == "__main__":
    import os
    from pathlib import Path
    import secrets
    from tempfile import TemporaryDirectory
    import config
    import uvicorn

    with TemporaryDirectory(prefix="careerpilot-browser-") as tmp:
        root = Path(tmp).resolve()
        for key in list(os.environ):
            if key.startswith(("SMTP_", "GROQ_", "TAVILY_", "LANGCHAIN_", "LANGSMITH_")):
                del os.environ[key]
        os.environ.update(DATABASE_PATH=str(root / "test.db"), CAREERPILOT_TESTING="1",
                          OFFLINE_MODE="true", PUBLIC_APP_URL="")
        config._test_settings = config.Settings(test_root=root, signing_key=secrets.token_urlsafe(48),
                                                offline=True)
        uvicorn.run("main:app", host="127.0.0.1", port=18932, access_log=False)
