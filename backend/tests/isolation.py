"""Process-wide test scope. Use serially in a dedicated test interpreter."""
from contextlib import ExitStack, contextmanager
import os
import logging
from pathlib import Path
import secrets
import socket
import sqlite3
import sys
import threading
from tempfile import TemporaryDirectory
from unittest.mock import patch

import config


def _deny_network(*args, **kwargs):
    raise AssertionError("Network disabled in isolated tests")


@contextmanager
def isolated_backend():
    modules = ("main", "careerpilot_agent_library")
    if any(name in sys.modules for name in modules) or os.getenv("CAREERPILOT_TESTING"):
        raise RuntimeError("Start isolation before importing the backend, in a fresh process")
    with TemporaryDirectory(prefix="careerpilot-test-") as tmp, ExitStack() as stack:
        # Keep the API access filter local to this disposable application.
        access = logging.getLogger("uvicorn.access")
        stack.enter_context(patch.object(access, "filters", access.filters.copy()))
        root = Path(tmp).resolve()
        env = {key: os.environ[key] for key in ("SYSTEMROOT", "WINDIR", "PATH", "COMSPEC")
               if key in os.environ}
        env.update(CAREERPILOT_TESTING="1", DATABASE_PATH=str(root / "test.db"),
                   OFFLINE_MODE="true", DISABLE_LEGACY_API="0", TEMP=str(root), TMP=str(root), TMPDIR=str(root))
        stack.enter_context(patch.dict(os.environ, env, clear=True))
        settings = config.Settings(test_root=root, signing_key=secrets.token_urlsafe(48), offline=True)
        stack.enter_context(patch.object(config, "_test_settings", settings))
        # Windows asyncio builds its internal wakeup pipe via socketpair().
        # Allow only the stdlib pair constructor's thread-local loopback connect.
        pair_state = threading.local()
        original_pair = socket.socketpair
        original_connect = socket.socket.connect

        def local_pair(*args, **kwargs):
            pair_state.active = True
            try:
                return original_pair(*args, **kwargs)
            finally:
                pair_state.active = False

        def guarded_connect_socket(sock, address):
            if (getattr(pair_state, "active", False) and isinstance(address, tuple)
                    and address[0] in ("127.0.0.1", "::1")):
                return original_connect(sock, address)
            _deny_network()

        stack.enter_context(patch.object(socket, "socketpair", local_pair))
        stack.enter_context(patch.object(socket.socket, "connect", guarded_connect_socket))
        for target, names in (
            (socket, ("create_connection", "getaddrinfo", "gethostbyname",
                      "gethostbyname_ex", "gethostbyaddr", "getnameinfo")),
            (socket.socket, ("connect_ex", "sendto", "sendmsg")),
        ):
            for name in names:
                if hasattr(target, name):
                    stack.enter_context(patch.object(target, name, _deny_network))

        connect = sqlite3.connect

        def guarded_connect(database, *args, **kwargs):
            if database is None:
                raise RuntimeError("Missing database path")
            return connect(settings.database_path(database), *args, **kwargs)

        for module in (sqlite3, sqlite3.dbapi2):
            stack.enter_context(patch.object(module, "connect", guarded_connect))
        try:
            yield settings
        finally:
            for name in modules:
                sys.modules.pop(name, None)
