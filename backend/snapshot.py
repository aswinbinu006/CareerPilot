"""Create a consistent SQLite snapshot, or restore into a new file for validation."""
import argparse
from contextlib import closing
import os
from pathlib import Path
import sqlite3


def copy_database(source: Path, destination: Path, *, restore=False):
    source = source.resolve(strict=True)
    if not source.is_file():
        raise ValueError("Expected a database file")
    with closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as db:
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='users'").fetchone():
            raise ValueError("Unexpected database schema")
        os.close(os.open(destination, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600))
        with closing(sqlite3.connect(destination)) as target, target:
            db.backup(target)
            if target.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
                raise RuntimeError("Integrity check failed. Do not promote the output.")
            if restore:
                target.execute("DELETE FROM auth_sessions")
                target.execute("DELETE FROM account_links")
                if target.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='guardian_grants'").fetchone():
                    target.execute("DELETE FROM guardian_grants WHERE user_id IS NULL")
                    target.execute("UPDATE guardian_grants SET notice='restore-review-required'")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["backup", "restore"])
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    copy_database(args.source, args.destination, restore=args.mode == "restore")
    print("Created new file and verified SQLite integrity.")
