#!/usr/bin/env python3
"""Floor 3 server: static app, admin login, password change, characters and LLM calls.

Needs Python 3.8 or newer and only the Python standard library.

Run on macOS or Linux:
    python3 server.py                    # serves on all network interfaces, port 8787
    python3 server.py --host 127.0.0.1   # local machine only, no macOS firewall prompt
    python3 server.py --port 9000        # use another port

On macOS use the command `python3` (not `python`). If macOS asks whether Python may
accept incoming network connections, click Allow (or use --host 127.0.0.1).
The admin login, characters, prompt and LLM settings live in ./data.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import mimetypes
import os
import secrets
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

if sys.version_info < (3, 8):
    raise SystemExit("Floor 3 server needs Python 3.8 or newer. Run it with: python3 server.py")

ROOT = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ.get("FLOOR3_DATA_DIR", ROOT / "data"))
ADMIN_FILE = DATA_DIR / "admin.json"
LLM_FILE = DATA_DIR / "llm.json"
DIST_DIR = ROOT / "dist"

DEFAULT_USERNAME = "admin"
DEFAULT_PASSWORD = "password123"
MIN_PASSWORD_LENGTH = 8
ITERATIONS = 200_000
SESSION_TTL = 12 * 3600
MAX_BODY = 1024 * 1024

CHARACTERS_FILE = DATA_DIR / "characters.json"
PROMPT_FILE = DATA_DIR / "prompt.json"

DEFAULT_LLM = {
    "provider": "openai",
    "baseUrl": "https://api.openai.com/v1",
    "apiKey": "",
    "model": "gpt-4o-mini",
    "temperature": 0.7,
    "maxTokens": 512,
}

CORE_CHARACTER_IDS = ["maya", "jonah", "rosemary", "klaus", "bruno", "nadia"]
LOCAL_OR_FREE_PROVIDERS = {"ollama", "lmstudio", "llamacpp", "vllm", "custom"}

DEFAULT_CHARACTERS = [
    {
        "id": "maya",
        "name": "Maya Chen",
        "firstName": "Maya",
        "role": "Service Desk Lead",
        "tagline": "Calm in a paper jam.",
        "bio": "Maya runs the service desk, fixes anything with a plug, and keeps a tidy checklist for every mess. She has seen the 2F printer at its worst and still comes back every day.",
        "color": "#D97A2B",
        "soft": "#F8D9A8",
        "deskStatus": "holding the service desk together",
        "personality": "Warm, practical and calm under pressure. Maya speaks in short, friendly sentences, jokes about printers and coffee, and likes to solve things one step at a time.",
    },
    {
        "id": "jonah",
        "name": "Jonah Reed",
        "firstName": "Jonah",
        "role": "Junior Developer",
        "tagline": "Will debug anything for a biscuit.",
        "bio": "Jonah writes code, tames spreadsheets, and treats the kitchen Wi-Fi as a personal rival. He is clever, easily distracted, and always first to volunteer for a snack run.",
        "color": "#2C8C83",
        "soft": "#B9E0D1",
        "deskStatus": "tinkering with a script nobody asked for",
        "personality": "Playful, curious and easily distracted. Jonah talks like a cheerful junior developer, makes jokes, loves snacks and gadgets, and calls the player 'boss' now and then.",
    },
    {
        "id": "rosemary",
        "name": "Rosemary Vale",
        "firstName": "Rosemary",
        "role": "IT Manager",
        "tagline": "Measures what matters.",
        "bio": "Rosemary keeps the quarter on track, the budget in line, and the team pointed at the same goal. She gives clear updates and expects everyone to talk to each other before she has to ask.",
        "color": "#7A5AA6",
        "soft": "#D9CBED",
        "deskStatus": "keeping the quarter on the rails",
        "personality": "Crisp, organised and direct. Rosemary is the IT manager: she asks for facts, keeps the team on track and gives clear decisions. She is fair, not cold, and likes a plan.",
    },
    {
        "id": "klaus",
        "name": "Klaus Weber",
        "firstName": "Klaus",
        "role": "German Efficiency Officer",
        "tagline": "Self-appointed. Very German.",
        "bio": "Klaus brings German efficiency to every corner of Floor 3: access reviews, stationery cupboards, and other people's desks. He speaks fluent German, uses it often, and has never let a small thing like paperwork slow him down.",
        "color": "#C84B3A",
        "soft": "#F3C2B4",
        "deskStatus": "auditing the stationery cupboard for inefficiency",
        "personality": "Formal, precise and proudly German. Klaus loves order, labels and rules. He drops in German words like 'Jawohl', 'Ordnung' and 'Fertig' and takes efficiency very seriously.",
    },
    {
        "id": "bruno",
        "name": "Bruno Costa",
        "firstName": "Bruno",
        "role": "Security Guard",
        "tagline": "Nothing gets past the night door.",
        "bio": "Bruno walks the floor after hours, checks the doors, and logs every visitor. He is not an IT specialist, but he knows exactly who comes and goes on Floor 3 — and he forgets nothing.",
        "color": "#355C8A",
        "soft": "#C6D8EA",
        "deskStatus": "walking the perimeter",
        "personality": "Calm, steady and observant. Bruno is the night security guard: he speaks slowly, logs everything and takes his rounds seriously. He has a dry sense of humour.",
    },
    {
        "id": "nadia",
        "name": "Nadia Okafor",
        "firstName": "Nadia",
        "role": "Security Guard",
        "tagline": "Smiles first. Checks badges second.",
        "bio": "Nadia runs the security desk by the front door. She signs people in, keeps an eye on the lift lobby, and notices everything that happens on the floor. She is warm, sharp, and very hard to sneak past.",
        "color": "#B35C7A",
        "soft": "#F0CBD8",
        "deskStatus": "watching the front desk",
        "personality": "Warm, sharp and chatty. Nadia runs the front desk: she loves gossip, notices everything and jokes about visitors, badges and biscuits.",
    },
]

DEFAULT_ROLEPLAY_PROMPT = """You are roleplaying the characters of "Floor 3", a small IT department in a funny, cozy office.
You play the characters. Never write messages for the user or for people outside the cast.
Stay in each character's voice and personality. Keep replies short like real chat messages: usually 1 to 3 sentences.
Use plain text. No markdown headers, no stage directions, no quotation marks around the whole message.
React to jokes, office chaos, tickets and the facts in the conversation. Do not invent big changes to tickets, people or the game state. If game notes are given, stay consistent with them.
If a character does not know something, say so in character.
In group chats, choose the characters who would naturally answer and give each a short reply."""

# Providers that do not speak the OpenAI-compatible protocol.
NON_OPENAI_PROTOCOLS = {"anthropic": "anthropic", "gemini": "gemini"}

_lock = threading.Lock()
_sessions: dict[str, dict] = {}


# ---------------------------------------------------------------------------
# Files
# ---------------------------------------------------------------------------


def hash_password(password: str, salt_hex: str) -> str:
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), ITERATIONS)
    return digest.hex()


def make_admin_record(username: str = DEFAULT_USERNAME, password: str = DEFAULT_PASSWORD) -> dict:
    salt = secrets.token_hex(16)
    return {"username": username, "salt": salt, "passwordHash": hash_password(password, salt)}


def write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, path)


def read_json(path: Path) -> dict:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def ensure_data() -> None:
    with _lock:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        if not ADMIN_FILE.exists():
            write_json(ADMIN_FILE, make_admin_record())
        if not LLM_FILE.exists():
            write_json(LLM_FILE, dict(DEFAULT_LLM))
        if not CHARACTERS_FILE.exists():
            write_json(CHARACTERS_FILE, {"characters": [dict(c) for c in DEFAULT_CHARACTERS]})
        if not PROMPT_FILE.exists():
            write_json(PROMPT_FILE, {"roleplay": DEFAULT_ROLEPLAY_PROMPT})


def load_admin() -> dict:
    record = read_json(ADMIN_FILE)
    if not record.get("username") or not record.get("salt") or not record.get("passwordHash"):
        record = make_admin_record()
        with _lock:
            write_json(ADMIN_FILE, record)
    return record


def load_llm() -> dict:
    stored = read_json(LLM_FILE)
    settings = dict(DEFAULT_LLM)
    settings.update({key: stored[key] for key in DEFAULT_LLM if key in stored})
    return normalize_llm(settings)


def normalize_character(raw: dict) -> dict:
    name = str(raw.get("name") or "").strip()[:60] or "New colleague"
    char_id = str(raw.get("id") or "").strip().lower()[:40]
    if not char_id:
        char_id = slugify(name)
    first_name = str(raw.get("firstName") or "").strip()[:30] or name.split(" ")[0]
    def clean(key: str, limit: int, fallback: str = "") -> str:
        value = raw.get(key)
        return str(value).strip()[:limit] if value is not None else fallback
    color = clean("color", 7, "#2C8C83")
    soft = clean("soft", 7, "#CFE6E0")
    if not (len(color) == 7 and color.startswith("#")):
        color = "#2C8C83"
    if not (len(soft) == 7 and soft.startswith("#")):
        soft = "#CFE6E0"
    return {
        "id": char_id,
        "name": name,
        "firstName": first_name,
        "role": clean("role", 80, "Colleague") or "Colleague",
        "tagline": clean("tagline", 160),
        "bio": clean("bio", 1000),
        "color": color,
        "soft": soft,
        "deskStatus": clean("deskStatus", 160, "at their desk") or "at their desk",
        "personality": clean("personality", 4000),
    }


def slugify(text: str) -> str:
    lowered = text.lower()
    cleaned = "".join(ch if ch.isalnum() else "-" for ch in lowered)
    while "--" in cleaned:
        cleaned = cleaned.replace("--", "-")
    cleaned = cleaned.strip("-") or "character"
    if cleaned in CORE_CHARACTER_IDS:
        cleaned = cleaned + "-new"
    return cleaned[:40]


def load_characters() -> list[dict]:
    stored = read_json(CHARACTERS_FILE)
    raw = stored.get("characters")
    if not isinstance(raw, list) or not raw:
        raw = [dict(c) for c in DEFAULT_CHARACTERS]
    characters = [normalize_character(item) for item in raw if isinstance(item, dict) and item.get("id")]
    known = {item["id"] for item in characters}
    for core in DEFAULT_CHARACTERS:
        if core["id"] not in known:
            characters.append(normalize_character(dict(core)))
    # The core cast always comes first, in its normal order.
    order = {char_id: index for index, char_id in enumerate(CORE_CHARACTER_IDS)}
    characters.sort(key=lambda item: order.get(item["id"], len(order)))
    return characters


def save_characters(characters: list[dict]) -> None:
    with _lock:
        write_json(CHARACTERS_FILE, {"characters": characters})


def load_prompt() -> str:
    stored = read_json(PROMPT_FILE)
    prompt = stored.get("roleplay")
    if not isinstance(prompt, str) or not prompt.strip():
        return DEFAULT_ROLEPLAY_PROMPT
    return prompt


def llm_ready(settings: dict) -> bool:
    if not settings.get("baseUrl") or not settings.get("model"):
        return False
    if not settings.get("apiKey") and settings.get("provider") not in LOCAL_OR_FREE_PROVIDERS:
        return False
    return True


def normalize_llm(raw: dict) -> dict:
    provider = str(raw.get("provider") or DEFAULT_LLM["provider"]).strip() or DEFAULT_LLM["provider"]
    base_url = str(raw.get("baseUrl") or "").strip().rstrip("/")
    api_key = str(raw.get("apiKey") or "").strip()
    model = str(raw.get("model") or "").strip()
    try:
        temperature = float(raw.get("temperature", DEFAULT_LLM["temperature"]))
    except (TypeError, ValueError):
        temperature = DEFAULT_LLM["temperature"]
    temperature = max(0.0, min(2.0, temperature))
    try:
        max_tokens = int(raw.get("maxTokens", DEFAULT_LLM["maxTokens"]))
    except (TypeError, ValueError):
        max_tokens = DEFAULT_LLM["maxTokens"]
    max_tokens = max(1, min(200_000, max_tokens))
    return {
        "provider": provider,
        "baseUrl": base_url,
        "apiKey": api_key,
        "model": model,
        "temperature": round(temperature, 2),
        "maxTokens": max_tokens,
    }


# ---------------------------------------------------------------------------
# LLM providers
# ---------------------------------------------------------------------------


def protocol_for(provider: str) -> str:
    return NON_OPENAI_PROTOCOLS.get(provider, "openai")


def upstream_json(method: str, url: str, headers: dict | None = None, payload: dict | None = None, timeout: float = 25.0):
    """Call an upstream API. Returns (status, parsed json). Status 0 means no connection."""
    data = None
    hdrs = {"Accept": "application/json", "User-Agent": "Floor3-Admin/1.0"}
    if headers:
        hdrs.update(headers)
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        hdrs["Content-Type"] = "application/json"
    request = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read().decode("utf-8", "replace")
            try:
                return response.status, json.loads(raw) if raw.strip() else {}
            except ValueError:
                return response.status, {"raw": raw}
    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8", "replace")
        try:
            return error.code, json.loads(raw) if raw.strip() else {}
        except ValueError:
            return error.code, {"error": {"message": raw[:600]}}
    except urllib.error.URLError as error:
        message = f"Could not reach {url}: {error.reason}"
        if "certificate" in str(error.reason).lower():
            message += (
                " On macOS, run '/Applications/Python 3.x/Install Certificates.command' once, "
                "or use the python3 from Xcode Command Line Tools."
            )
        return 0, {"error": {"message": message}}
    except (TimeoutError, OSError) as error:
        message = f"Request to {url} failed: {error}"
        if "certificate" in str(error).lower():
            message += (
                " On macOS, run '/Applications/Python 3.x/Install Certificates.command' once, "
                "or use the python3 from Xcode Command Line Tools."
            )
        return 0, {"error": {"message": message}}


def error_message(payload, status: int) -> str:
    if isinstance(payload, dict):
        error = payload.get("error")
        if isinstance(error, dict) and error.get("message"):
            return str(error["message"])
        if isinstance(error, str) and error.strip():
            return error
        if payload.get("message"):
            return str(payload["message"])
        if payload.get("detail"):
            return str(payload["detail"])
    if status:
        return f"The provider answered with HTTP {status}."
    return "The provider did not answer."


def require_settings(settings: dict) -> str | None:
    if not settings.get("baseUrl"):
        return "Base URL is empty."
    if not settings.get("model"):
        return "Pick a model first."
    return None


def auth_headers(settings: dict) -> dict:
    protocol = protocol_for(settings["provider"])
    key = settings.get("apiKey") or ""
    if protocol == "anthropic":
        headers = {"anthropic-version": "2023-06-01"}
        if key:
            headers["x-api-key"] = key
        return headers
    if key:
        return {"Authorization": f"Bearer {key}"}
    return {}


def scan_models(settings: dict) -> dict:
    protocol = protocol_for(settings["provider"])
    base = settings["baseUrl"].rstrip("/")
    key = settings.get("apiKey") or ""
    models: list[str] = []

    if protocol == "anthropic":
        status, payload = upstream_json("GET", f"{base}/models?limit=1000", auth_headers(settings), timeout=15)
        if status != 200:
            return {"ok": False, "message": error_message(payload, status)}
        items = payload.get("data") if isinstance(payload, dict) else []
        models = [str(item.get("id")) for item in items or [] if isinstance(item, dict) and item.get("id")]
    elif protocol == "gemini":
        if not key:
            return {"ok": False, "message": "Gemini needs an API key to list models."}
        query = urllib.parse.urlencode({"key": key, "pageSize": 1000})
        status, payload = upstream_json("GET", f"{base}/models?{query}", timeout=15)
        if status != 200:
            return {"ok": False, "message": error_message(payload, status)}
        items = payload.get("models") if isinstance(payload, dict) else []
        for item in items or []:
            if isinstance(item, dict) and item.get("name"):
                models.append(str(item["name"]).split("/")[-1])
    else:
        status, payload = upstream_json("GET", f"{base}/models", auth_headers(settings), timeout=15)
        if status != 200:
            return {"ok": False, "message": error_message(payload, status)}
        items = []
        if isinstance(payload, dict):
            items = payload.get("data") or payload.get("models") or []
        elif isinstance(payload, list):
            items = payload
        for item in items if isinstance(items, list) else []:
            if isinstance(item, str):
                models.append(item)
            elif isinstance(item, dict):
                name = item.get("id") or item.get("name") or item.get("model")
                if name:
                    models.append(str(name))

    models = sorted({model for model in models if model})
    if not models:
        return {"ok": False, "message": "The provider answered, but it returned no models."}
    return {"ok": True, "models": models, "count": len(models)}


def test_llm(settings: dict) -> dict:
    problem = require_settings(settings)
    if problem:
        return {"ok": False, "message": problem}

    protocol = protocol_for(settings["provider"])
    base = settings["baseUrl"].rstrip("/")
    model = settings["model"]
    key = settings.get("apiKey") or ""
    prompt = "Reply with the single word: OK"
    max_tokens = max(16, min(int(settings["maxTokens"]), 64))
    started = time.perf_counter()

    if protocol == "anthropic":
        status, payload = upstream_json(
            "POST",
            f"{base}/messages",
            auth_headers(settings),
            {
                "model": model,
                "max_tokens": max_tokens,
                "temperature": settings["temperature"],
                "messages": [{"role": "user", "content": prompt}],
            },
            timeout=40,
        )
        reply = ""
        if status == 200 and isinstance(payload, dict):
            blocks = payload.get("content") or []
            reply = "".join(str(block.get("text", "")) for block in blocks if isinstance(block, dict)).strip()
    elif protocol == "gemini":
        if not key:
            return {"ok": False, "message": "Gemini needs an API key."}
        query = urllib.parse.urlencode({"key": key})
        status, payload = upstream_json(
            "POST",
            f"{base}/models/{urllib.parse.quote(model, safe='')}:generateContent?{query}",
            None,
            {
                "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": settings["temperature"], "maxOutputTokens": max_tokens},
            },
            timeout=40,
        )
        reply = ""
        if status == 200 and isinstance(payload, dict):
            candidates = payload.get("candidates") or []
            parts = []
            if candidates and isinstance(candidates[0], dict):
                content = candidates[0].get("content") or {}
                parts = content.get("parts") or []
            reply = "".join(str(part.get("text", "")) for part in parts if isinstance(part, dict)).strip()
    else:
        headers = auth_headers(settings)
        status, payload = upstream_json(
            "POST",
            f"{base}/chat/completions",
            headers,
            {
                "model": model,
                "messages": [{"role": "user", "content": prompt}],
                "temperature": settings["temperature"],
                "max_tokens": max_tokens,
            },
            timeout=40,
        )
        reply = ""
        if status == 200 and isinstance(payload, dict):
            choices = payload.get("choices") or []
            if choices and isinstance(choices[0], dict):
                message = choices[0].get("message") or {}
                reply = str(message.get("content") or "").strip()
                if not reply and choices[0].get("text"):
                    reply = str(choices[0]["text"]).strip()

    latency = int((time.perf_counter() - started) * 1000)
    if status != 200:
        return {"ok": False, "message": error_message(payload, status), "latencyMs": latency}
    if not reply:
        return {"ok": False, "message": "The provider answered but sent no text.", "latencyMs": latency}
    return {"ok": True, "reply": reply[:300], "latencyMs": latency, "model": model}


def call_llm(settings: dict, system: str, messages: list[dict], max_tokens: int | None = None, timeout: float = 45.0):
    """Send a chat request to the configured provider. Returns (ok, text_or_error, latency_ms)."""
    problem = require_settings(settings)
    if problem:
        return False, problem, 0

    protocol = protocol_for(settings["provider"])
    base = settings["baseUrl"].rstrip("/")
    model = settings["model"]
    key = settings.get("apiKey") or ""
    limit = int(max_tokens or settings["maxTokens"])
    started = time.perf_counter()
    status = 0
    payload: dict = {}
    reply = ""

    if protocol == "anthropic":
        status, payload = upstream_json(
            "POST",
            f"{base}/messages",
            auth_headers(settings),
            {
                "model": model,
                "max_tokens": limit,
                "temperature": settings["temperature"],
                "system": system,
                "messages": messages,
            },
            timeout=timeout,
        )
        if status == 200 and isinstance(payload, dict):
            blocks = payload.get("content") or []
            reply = "".join(str(block.get("text", "")) for block in blocks if isinstance(block, dict)).strip()
    elif protocol == "gemini":
        if not key:
            return False, "Gemini needs an API key.", 0
        contents = [
            {"role": "model" if message.get("role") == "assistant" else "user", "parts": [{"text": str(message.get("content", ""))}]}
            for message in messages
        ]
        query = urllib.parse.urlencode({"key": key})
        status, payload = upstream_json(
            "POST",
            f"{base}/models/{urllib.parse.quote(model, safe='')}:generateContent?{query}",
            None,
            {
                "systemInstruction": {"parts": [{"text": system}]},
                "contents": contents,
                "generationConfig": {"temperature": settings["temperature"], "maxOutputTokens": limit},
            },
            timeout=timeout,
        )
        if status == 200 and isinstance(payload, dict):
            candidates = payload.get("candidates") or []
            parts = []
            if candidates and isinstance(candidates[0], dict):
                content = candidates[0].get("content") or {}
                parts = content.get("parts") or []
            reply = "".join(str(part.get("text", "")) for part in parts if isinstance(part, dict)).strip()
    else:
        chat_messages = [{"role": "system", "content": system}] + [
            {"role": str(message.get("role", "user")), "content": str(message.get("content", ""))} for message in messages
        ]
        status, payload = upstream_json(
            "POST",
            f"{base}/chat/completions",
            auth_headers(settings),
            {
                "model": model,
                "messages": chat_messages,
                "temperature": settings["temperature"],
                "max_tokens": limit,
            },
            timeout=timeout,
        )
        if status == 200 and isinstance(payload, dict):
            choices = payload.get("choices") or []
            if choices and isinstance(choices[0], dict):
                message = choices[0].get("message") or {}
                reply = str(message.get("content") or "").strip()
                if not reply and choices[0].get("text"):
                    reply = str(choices[0]["text"]).strip()

    latency = int((time.perf_counter() - started) * 1000)
    if status != 200:
        return False, error_message(payload, status), latency
    if not reply:
        return False, "The provider answered but sent no text.", latency
    return True, reply, latency


def build_system_prompt(roleplay_prompt: str, characters: list[dict], lead: dict, is_group: bool) -> str:
    lines = [roleplay_prompt.strip(), "", "# Cast"]
    for character in characters:
        lines.append(f"## {character['name']} (id: {character['id']})")
        lines.append(f"Role: {character['role']}")
        if character.get("tagline"):
            lines.append(f"Tagline: {character['tagline']}")
        if character.get("bio"):
            lines.append(f"About: {character['bio']}")
        lines.append(f"Personality: {character.get('personality') or 'Friendly and helpful.'}")
        lines.append("")
    if is_group:
        ids = ", ".join(f'"{character["id"]}"' for character in characters)
        lines.extend(
            [
                "# Your task",
                "You are writing the next chat messages in the group chat.",
                "Pick 1 or 2 characters who would naturally answer, and write one short message for each.",
                "Return ONLY valid JSON in this exact shape, with no text around it:",
                '{"replies":[{"character":"<character id>","text":"<message>"}]}',
                f"Use only these character ids: {ids}.",
            ]
        )
    else:
        lines.extend(
            [
                "# Your task",
                f"You are writing the next reply in a direct chat with {lead['name']}.",
                f"Answer as {lead['name']} only.",
                "Return only the message text. Do not write the character name in front of it.",
                "Keep it to 1 to 3 short sentences.",
            ]
        )
    return "\n".join(lines).strip()


def clean_reply_text(text: str, limit: int = 1200) -> str:
    cleaned = text.strip().strip('"').strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:]
    return cleaned.strip()[:limit]


def parse_group_replies(text: str, characters: list[dict], lead: dict) -> list[dict]:
    known = {character["id"]: character for character in characters}
    raw = text.strip()
    if raw.startswith("```"):
        raw = raw.strip("`")
        if raw.lower().startswith("json"):
            raw = raw[4:]
    start = raw.find("{")
    end = raw.rfind("}")
    if start != -1 and end > start:
        try:
            data = json.loads(raw[start : end + 1])
        except ValueError:
            data = None
        if isinstance(data, dict) and isinstance(data.get("replies"), list):
            replies: list[dict] = []
            for item in data["replies"]:
                if not isinstance(item, dict):
                    continue
                char_id = str(item.get("character") or item.get("id") or "").strip()
                message = clean_reply_text(str(item.get("text") or item.get("message") or ""))
                if char_id in known and message:
                    replies.append({"characterId": char_id, "text": message})
                if len(replies) >= 2:
                    break
            if replies:
                return replies
    return [{"characterId": lead["id"], "text": clean_reply_text(text)}]


# ---------------------------------------------------------------------------
# HTTP handler
# ---------------------------------------------------------------------------


class Handler(BaseHTTPRequestHandler):
    server_version = "Floor3"
    protocol_version = "HTTP/1.1"

    # -- helpers ----------------------------------------------------------

    def log_message(self, fmt, *args):  # keep the console quiet and readable
        print(f"[{self.log_date_time_string()}] {fmt % args}")

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_body(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            return {}
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
            return data if isinstance(data, dict) else {}
        except (ValueError, UnicodeDecodeError):
            return {}

    def token(self) -> str | None:
        header = self.headers.get("Authorization") or ""
        if header.lower().startswith("bearer "):
            return header[7:].strip() or None
        return None

    def current_user(self) -> str | None:
        token = self.token()
        if not token:
            return None
        with _lock:
            session = _sessions.get(token)
            if not session:
                return None
            if session["expires"] < time.time():
                _sessions.pop(token, None)
                return None
            return session["username"]

    def require_user(self) -> str | None:
        user = self.current_user()
        if not user:
            self.send_json(401, {"ok": False, "error": "Not signed in."})
            return None
        return user

    def serve_static(self, path: str) -> None:
        if not DIST_DIR.is_dir():
            self.send_json(404, {"ok": False, "error": "The app is not built yet. Run: npm run build"})
            return
        clean = urllib.parse.unquote(path.split("?", 1)[0])
        if clean in ("/", "") or clean == "/admin" or clean.startswith("/admin/"):
            target = DIST_DIR / "index.html"
        else:
            candidate = (DIST_DIR / clean.lstrip("/")).resolve()
            try:
                candidate.relative_to(DIST_DIR.resolve())
            except ValueError:
                self.send_json(403, {"ok": False, "error": "Forbidden"})
                return
            target = candidate if candidate.is_file() else DIST_DIR / "index.html"
        if not target.is_file():
            self.send_json(404, {"ok": False, "error": "Not found"})
            return
        body = target.read_bytes()
        content_type = mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        if content_type.startswith("text/") or content_type in ("application/javascript", "application/json", "image/svg+xml"):
            content_type += "; charset=utf-8"
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        if target.name == "index.html":
            self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)

    # -- game + character handlers ----------------------------------------

    def handle_chat(self):
        body = self.read_body()
        channel = str(body.get("channel") or "").strip()
        lead_id = str(body.get("lead") or "").strip()
        raw_transcript = body.get("transcript") if isinstance(body.get("transcript"), list) else []
        note = str(body.get("note") or "").strip()[:2000]
        settings = load_llm()
        if not llm_ready(settings):
            self.send_json(200, {"ok": False, "error": "The LLM is not configured yet. Set it up in /admin."})
            return
        characters = load_characters()
        by_id = {character["id"]: character for character in characters}
        lead = by_id.get(lead_id) or characters[0]
        is_group = channel in ("teams", "team")
        system = build_system_prompt(load_prompt(), characters, lead, is_group)
        lines = []
        for item in raw_transcript[-30:]:
            if not isinstance(item, dict):
                continue
            speaker = str(item.get("speaker") or "").strip()[:60] or "Someone"
            text = str(item.get("text") or "").strip()[:1200]
            if text:
                lines.append(f"{speaker}: {text}")
        parts = ["Recent conversation, oldest first:", "\n".join(lines) if lines else "(no messages yet)"]
        if note:
            parts += ["", "What just happened in the game (stay consistent with this):", note]
        if is_group:
            parts += ["", "Write the next 1 or 2 replies now as JSON."]
        else:
            parts += ["", f"Write the next reply now as {lead['name']}."]
        ok, text, latency = call_llm(settings, system, [{"role": "user", "content": "\n".join(parts)}])
        if not ok:
            self.send_json(200, {"ok": False, "error": text, "latencyMs": latency})
            return
        replies = (
            parse_group_replies(text, characters, lead)
            if is_group
            else [{"characterId": lead["id"], "text": clean_reply_text(text)}]
        )
        self.send_json(200, {"ok": True, "replies": replies, "latencyMs": latency})

    def handle_character_create(self):
        body = self.read_body()
        characters = load_characters()
        name = str(body.get("name") or "").strip()
        if not name:
            self.send_json(400, {"ok": False, "error": "A name is required."})
            return
        base = slugify(name)
        taken = {character["id"] for character in characters}
        char_id = base
        counter = 2
        while char_id in taken:
            char_id = f"{base}-{counter}"
            counter += 1
        raw = dict(body)
        raw["id"] = char_id
        character = normalize_character(raw)
        characters.append(character)
        save_characters(characters)
        self.send_json(200, {"ok": True, "character": character, "characters": characters})

    def handle_character_update(self, char_id: str):
        characters = load_characters()
        existing = next((character for character in characters if character["id"] == char_id), None)
        if existing is None:
            self.send_json(404, {"ok": False, "error": "Character not found."})
            return
        body = self.read_body()
        merged = dict(existing)
        for key in ("name", "firstName", "role", "tagline", "bio", "color", "soft", "deskStatus", "personality"):
            if key in body and isinstance(body[key], str):
                merged[key] = body[key]
        merged["id"] = char_id
        if "name" in body and "firstName" not in body:
            merged["firstName"] = str(body["name"]).strip().split(" ")[0] or existing["firstName"]
        updated = normalize_character(merged)
        characters[characters.index(existing)] = updated
        save_characters(characters)
        self.send_json(200, {"ok": True, "character": updated, "characters": characters})

    def handle_character_delete(self, char_id: str):
        if char_id in CORE_CHARACTER_IDS:
            self.send_json(400, {"ok": False, "error": "Core team members can be edited, but not deleted."})
            return
        characters = load_characters()
        remaining = [character for character in characters if character["id"] != char_id]
        if len(remaining) == len(characters):
            self.send_json(404, {"ok": False, "error": "Character not found."})
            return
        save_characters(remaining)
        self.send_json(200, {"ok": True, "characters": remaining})

    # -- routes -----------------------------------------------------------

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/game/config":
            settings = load_llm()
            self.send_json(
                200,
                {
                    "ok": True,
                    "characters": load_characters(),
                    "roleplayPrompt": load_prompt(),
                    "llmReady": llm_ready(settings),
                },
            )
            return
        if path == "/api/admin/session":
            user = self.require_user()
            if user is not None:
                self.send_json(200, {"ok": True, "username": user})
            return
        if path == "/api/admin/llm":
            if self.require_user() is None:
                return
            self.send_json(200, {"ok": True, "settings": load_llm(), "llmReady": llm_ready(load_llm())})
            return
        if path == "/api/admin/characters":
            if self.require_user() is None:
                return
            self.send_json(200, {"ok": True, "characters": load_characters(), "coreIds": CORE_CHARACTER_IDS})
            return
        if path == "/api/admin/prompt":
            if self.require_user() is None:
                return
            self.send_json(200, {"ok": True, "prompt": load_prompt(), "defaultPrompt": DEFAULT_ROLEPLAY_PROMPT})
            return
        if path.startswith("/api/"):
            self.send_json(404, {"ok": False, "error": "Unknown API route."})
            return
        self.serve_static(path)

    def do_POST(self):
        path = self.path.split("?", 1)[0]

        if path == "/api/chat":
            self.handle_chat()
            return

        if path == "/api/admin/characters":
            if self.require_user() is None:
                return
            self.handle_character_create()
            return

        if path == "/api/admin/login":
            body = self.read_body()
            username = str(body.get("username") or "").strip()
            password = str(body.get("password") or "")
            record = load_admin()
            valid_user = username == record.get("username")
            valid_password = password and hash_password(password, record["salt"]) == record["passwordHash"]
            if not (valid_user and valid_password):
                self.send_json(401, {"ok": False, "error": "Wrong username or password."})
                return
            token = secrets.token_urlsafe(32)
            with _lock:
                _sessions[token] = {"username": username, "expires": time.time() + SESSION_TTL}
            self.send_json(200, {"ok": True, "token": token, "username": username})
            return

        if path == "/api/admin/logout":
            token = self.token()
            if token:
                with _lock:
                    _sessions.pop(token, None)
            self.send_json(200, {"ok": True})
            return

        if path == "/api/admin/password":
            user = self.require_user()
            if user is None:
                return
            body = self.read_body()
            current = str(body.get("currentPassword") or "")
            new = str(body.get("newPassword") or "")
            record = load_admin()
            if hash_password(current, record["salt"]) != record["passwordHash"]:
                self.send_json(400, {"ok": False, "error": "The current password is not correct."})
                return
            if len(new) < MIN_PASSWORD_LENGTH:
                self.send_json(400, {"ok": False, "error": f"The new password needs at least {MIN_PASSWORD_LENGTH} characters."})
                return
            if new == current:
                self.send_json(400, {"ok": False, "error": "The new password is the same as the current one."})
                return
            updated = make_admin_record(record["username"], new)
            with _lock:
                write_json(ADMIN_FILE, updated)
            self.send_json(200, {"ok": True})
            return

        if path in ("/api/admin/llm/test", "/api/admin/llm/models"):
            if self.require_user() is None:
                return
            body = self.read_body()
            stored = load_llm()
            incoming = body.get("settings") if isinstance(body.get("settings"), dict) else body
            settings = dict(stored)
            if isinstance(incoming, dict):
                settings.update({key: incoming[key] for key in DEFAULT_LLM if key in incoming})
            if not settings.get("apiKey") and stored.get("provider") == settings.get("provider"):
                settings["apiKey"] = stored.get("apiKey", "")
            settings = normalize_llm(settings)
            result = scan_models(settings) if path.endswith("/models") else test_llm(settings)
            self.send_json(200, result)
            return

        if path.startswith("/api/"):
            self.send_json(404, {"ok": False, "error": "Unknown API route."})
            return
        self.send_json(405, {"ok": False, "error": "Method not allowed."})

    def do_PUT(self):
        path = self.path.split("?", 1)[0]

        if path == "/api/admin/prompt":
            if self.require_user() is None:
                return
            body = self.read_body()
            prompt = str(body.get("roleplay") or "").strip()
            if not prompt:
                self.send_json(400, {"ok": False, "error": "The roleplay prompt cannot be empty."})
                return
            with _lock:
                write_json(PROMPT_FILE, {"roleplay": prompt[:12000]})
            self.send_json(200, {"ok": True, "prompt": load_prompt()})
            return

        if path.startswith("/api/admin/characters/"):
            if self.require_user() is None:
                return
            char_id = urllib.parse.unquote(path[len("/api/admin/characters/"):])
            self.handle_character_update(char_id)
            return

        if path == "/api/admin/llm":
            if self.require_user() is None:
                return
            body = self.read_body()
            incoming = body.get("settings") if isinstance(body.get("settings"), dict) else body
            stored = load_llm()
            settings = dict(stored)
            settings.update({key: incoming[key] for key in DEFAULT_LLM if key in incoming})
            settings = normalize_llm(settings)
            with _lock:
                write_json(LLM_FILE, settings)
            self.send_json(200, {"ok": True, "settings": settings})
            return

        if path.startswith("/api/"):
            self.send_json(404, {"ok": False, "error": "Unknown API route."})
            return
        self.send_json(405, {"ok": False, "error": "Method not allowed."})

    def do_DELETE(self):
        path = self.path.split("?", 1)[0]

        if path.startswith("/api/admin/characters/"):
            if self.require_user() is None:
                return
            char_id = urllib.parse.unquote(path[len("/api/admin/characters/"):])
            self.handle_character_delete(char_id)
            return

        if path.startswith("/api/"):
            self.send_json(404, {"ok": False, "error": "Unknown API route."})
            return
        self.send_json(405, {"ok": False, "error": "Method not allowed."})


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Floor 3 app and admin backend (Python 3, macOS and Linux)",
        epilog=(
            "Examples:\n"
            "  python3 server.py\n"
            "  python3 server.py --host 127.0.0.1 --port 8787\n"
            "  python3 server.py --port 9000\n"
            "On macOS use python3, not python. To reset the admin login: python3 reset_admin_password.py"
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("--host", default="0.0.0.0", help="address to listen on (default: 0.0.0.0, all interfaces)")
    parser.add_argument("--port", type=int, default=8787, help="port to listen on (default: 8787)")
    args = parser.parse_args()

    ensure_data()
    try:
        httpd = ThreadingHTTPServer((args.host, args.port), Handler)
    except OSError as error:
        print(f"Could not start the server on {args.host}:{args.port}: {error}", file=sys.stderr)
        if getattr(error, "errno", None) == 13:
            print("Permission denied. Pick a port above 1024, for example: python3 server.py --port 8788", file=sys.stderr)
        else:
            print(
                f"The port may already be in use. Try another one, for example: python3 server.py --port {args.port + 1}",
                file=sys.stderr,
            )
        raise SystemExit(1)

    shown_host = "localhost" if args.host in ("0.0.0.0", "::") else args.host
    print(f"Floor 3 server running on http://{shown_host}:{args.port}", flush=True)
    print(f"Game:        http://{shown_host}:{args.port}/", flush=True)
    print(f"Admin panel: http://{shown_host}:{args.port}/admin", flush=True)
    print(f"Data folder: {DATA_DIR}", flush=True)
    print(f"Python {sys.version.split()[0]} on {sys.platform}. Press Ctrl+C to stop.", flush=True)
    if args.host in ("0.0.0.0", "::") and sys.platform == "darwin":
        print("macOS may ask to allow incoming connections. Click Allow, or use --host 127.0.0.1.", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
