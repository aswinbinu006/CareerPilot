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
        import main
        import guardian
        import sqlite3
        from contextlib import closing
        from account_mail import digest
        with closing(sqlite3.connect(root / "test.db")) as db:
            for platform in ("desktop", "phone"):
                with db:
                    guardian.issue(db, "TEST-" + platform.upper(), "fixture", platform + "-minor@example.invalid")
                    db.execute("UPDATE guardian_grants SET invitation=?, withdrawal=? WHERE reference=?",
                               (digest(platform.ljust(43, "s")), digest(platform.ljust(43, "g")),
                                "TEST-" + platform.upper()))
        uvicorn.run(main.app, host="127.0.0.1", port=18932, access_log=False)
