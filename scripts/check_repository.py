"""Reject tracked local secrets and common embedded credential formats."""
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
TOKEN = re.compile(
    rb"(?:app-sk-[A-Za-z0-9_.-]{15,}|gsk_[A-Za-z0-9_]{20,}|"
    rb"sk-proj-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|"
    rb"pcsk_[A-Za-z0-9_-]{20,}|AKIA[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{35})"
)
PRIVATE_KEY = re.compile(rb"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")


def forbidden_path(path: str) -> bool:
    # Shared project instructions remain subject to credential-content scanning.
    if path == ".claude/CLAUDE.md":
        return False
    parts = PurePosixPath(path).parts
    filename = parts[-1]
    environment = filename == ".env" or filename.startswith(".env.")
    example = filename == ".env.example" or (
        filename.startswith(".env.") and filename.endswith(".example")
    )
    generated = {
        ".data", ".claude", ".next", ".venv", "node_modules", "__pycache__",
        ".vite", "dist", "coverage", "release", ".worktrees", ".deeksha",
        ".deeksha-sessions", ".elisa", ".chrome-profile", ".chromium-profile",
        "chrome-profile", "browser-profile", "chrome-user-data",
        "playwright-report", "test-results",
    }
    runtime = filename in {"runtime_config.json", "runtime-config.json"} or filename.endswith(".deeksha")
    return (environment and not example) or runtime or any(part in generated for part in parts)


def credential_signature(content: bytes) -> bool:
    return bool(TOKEN.search(content) or PRIVATE_KEY.search(content))


def main() -> int:
    paths = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0")
    failures = []
    checked = 0
    for relative in filter(None, paths):
        if forbidden_path(relative):
            failures.append((relative, "local configuration or generated files must not be tracked"))
            continue
        file = ROOT / relative
        if not file.is_file():
            continue
        checked += 1
        if credential_signature(file.read_bytes()):
            failures.append((relative, "credential signature detected; values withheld"))
    for path, reason in failures:
        print(f"FAIL: {path}: {reason}")
    print(f"Repository hygiene: {checked} files checked; {len(failures)} findings.")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
