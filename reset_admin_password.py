#!/usr/bin/env python3
"""Reset the Floor 3 admin login back to admin / password123.

Run:  python3 reset_admin_password.py
"""

from __future__ import annotations

import argparse

from server import ADMIN_FILE, DEFAULT_PASSWORD, DEFAULT_USERNAME, DATA_DIR, ensure_data, make_admin_record, write_json


def main() -> None:
    parser = argparse.ArgumentParser(description="Reset the Floor 3 admin password")
    parser.add_argument("--username", default=DEFAULT_USERNAME)
    parser.add_argument("--password", default=DEFAULT_PASSWORD)
    args = parser.parse_args()

    ensure_data()
    write_json(ADMIN_FILE, make_admin_record(args.username, args.password))
    print(f"Admin password reset in {ADMIN_FILE}")
    print(f"Username: {args.username}")
    print(f"Password: {args.password}")


if __name__ == "__main__":
    main()
