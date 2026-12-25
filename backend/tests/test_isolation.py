"""Run from backend with python -B -m unittest tests.test_isolation -v."""
from contextlib import closing
import os
from pathlib import Path
import socket
import sqlite3
import sys
import unittest
from unittest.mock import patch

import config
from tests.isolation import isolated_backend


class IsolationTests(unittest.TestCase):
    def test_testing_flag_alone_fails_closed(self):
        with patch.dict(os.environ, CAREERPILOT_TESTING="1"):
            with self.assertRaises(RuntimeError):
                config.load_settings(api=True)

    def test_missing_path(self):
        with isolated_backend():
            del os.environ["DATABASE_PATH"]
            with self.assertRaises(RuntimeError):
                config.load_settings()

    def test_reject_other_databases_before_open(self):
        with isolated_backend() as settings:
            root = settings.test_root
            other = root / "career_guidance.db"
            other.write_bytes(b"sentinel")
            outside = root.parent / (root.name + ".db")
            for path in (other, outside, ":memory:", ""):
                with self.assertRaises(RuntimeError):
                    sqlite3.connect(path)
            self.assertEqual(other.read_bytes(), b"sentinel")
            self.assertFalse(outside.exists())
            os.environ["DATABASE_PATH"] = str(other)
            with self.assertRaises(RuntimeError):
                config.load_settings(api=True)

    def test_network_blocked_before_io(self):
        with isolated_backend():
            with self.assertRaisesRegex(AssertionError, "Network disabled"):
                socket.getaddrinfo("example.invalid", 443)
            with socket.socket() as sock:
                with self.assertRaisesRegex(AssertionError, "Network disabled"):
                    sock.connect(("192.0.2.1", 443))

    def test_direct_localhost_blocked(self):
        # A mock beneath the guard prevents real I/O even if the guard regresses.
        with patch.object(socket.socket, "connect") as underlying:
            with isolated_backend(), socket.socket() as sock:
                with self.assertRaisesRegex(AssertionError, "Network disabled"):
                    sock.connect(("127.0.0.1", 8000))
                underlying.assert_not_called()

    def test_failure_restores_resources(self):
        original = (socket.socket.connect, sqlite3.connect, config._test_settings)
        with patch.dict(os.environ, DATABASE_PATH="synthetic.db"):
            with self.assertRaisesRegex(ValueError, "deliberate"):
                with isolated_backend() as settings:
                    with closing(sqlite3.connect(settings.database_path())) as conn:
                        conn.execute("CREATE TABLE sentinel (id INTEGER)")
                    raise ValueError("deliberate")
            self.assertFalse(settings.test_root.exists())
            self.assertEqual(os.environ["DATABASE_PATH"], "synthetic.db")
            self.assertEqual(original, (socket.socket.connect, sqlite3.connect, config._test_settings))

    def test_application_isolation_across_runs(self):
        with patch("dotenv.load_dotenv", side_effect=AssertionError("dotenv forbidden")) as loader:
            with patch.dict(os.environ, JWT_SECRET="unused", GROQ_API_KEY="unused", TAVILY_API_KEY="unused"):
                with isolated_backend() as first:
                    import main
                    import careerpilot_agent_library as agents
                    self.assertTrue(main.JWT_SECRET == first.signing_key != "unused")
                    self.assertFalse(main.global_llm.is_live or main.global_search.is_live)
                    self.assertFalse(agents.LLMClient(api_key="unused").is_live)
                    self.assertFalse(agents.TavilySearchTool(api_key="unused").is_live)
                    self.assertEqual(Path(main.global_db.db_path), first.test_root / "test.db")
                    with closing(sqlite3.connect(first.database_path())) as conn, conn:
                        conn.execute("INSERT INTO users (name,email,password_hash) VALUES ('A','a@example.invalid','demo')")
                    with self.assertRaises(RuntimeError):
                        agents.CareerDatabase(str(first.test_root / "other.db"))
                self.assertFalse(first.test_root.exists())
                self.assertNotIn("main", sys.modules)
                with isolated_backend() as second:
                    import main as fresh
                    self.assertNotEqual(first.test_root, second.test_root)
                    self.assertTrue(first.signing_key != fresh.JWT_SECRET)
                    with closing(sqlite3.connect(second.database_path())) as conn:
                        self.assertEqual(conn.execute("SELECT count(*) FROM users").fetchone()[0], 0)
                    with self.assertRaises(RuntimeError):
                        main.global_db.list_recent_sessions()
                loader.assert_not_called()

    def test_in_process_http_uses_disposable_identity(self):
        with isolated_backend() as settings:
            from fastapi.testclient import TestClient
            import main

            with TestClient(main.app) as client:
                with closing(sqlite3.connect(settings.database_path())) as conn, conn:
                    conn.execute("INSERT INTO users (name,email,password_hash) VALUES ('A','a@example.invalid','demo')")
                token = main.issue_token(1)
                result = client.get("/auth/validate", headers={"Authorization": f"Bearer {token}"})
                self.assertEqual(result.status_code, 200)
                self.assertEqual(result.json()["user"]["email"], "a@example.invalid")

    def test_normal_settings_with_mock_dotenv(self):
        with patch.dict(os.environ, {"DATABASE_PATH": "synthetic.db"}, clear=True):
            with patch("dotenv.load_dotenv") as loader:
                settings = config.load_settings(api=True)
                loader.assert_called_once()
                self.assertIsNone(settings.test_root)
                self.assertEqual(Path(settings.database_path()).name, "synthetic.db")
