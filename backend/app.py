import os
import json
import threading
import uuid
from flask import Flask, request, jsonify
from flask_cors import CORS
from automation import run_register_job

app = Flask(__name__)
CORS(app)

# ============ DATABASE TẠM (JSON) ============
BASE_DIR = os.path.dirname(__file__)
DB_FILE = os.path.join(BASE_DIR, "users_data.json")
GAMES_FILE = os.path.join(BASE_DIR, "games.json")
JOBS = {}  # job_id -> { status, result, error, logs }

def load_json(path, default):
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except:
            return default
    return default

def save_json(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

# ============ API: USER ============
@app.route("/api/user/<user_id>", methods=["GET"])
def get_user(user_id):
    users = load_json(DB_FILE, {})
    u = users.get(user_id, {"balance": 0, "name": "", "bank": "", "pin": "", "phone": ""})
    return jsonify(u)

@app.route("/api/user/<user_id>", methods=["POST"])
def save_user(user_id):
    users = load_json(DB_FILE, {})
    data = request.json or {}
    users.setdefault(user_id, {"balance": 0})
    users[user_id].update({k: v for k, v in data.items() if k in ("name","bank","pin","phone")})
    save_json(DB_FILE, users)
    return jsonify({"ok": True})

# ============ API: GAMES ============
@app.route("/api/games", methods=["GET"])
def get_games():
    return jsonify(load_json(GAMES_FILE, [
        {"group":"OKVIP","name":"CM88","url":"https://acm88.co/home/register"},
        {"group":"OKVIP","name":"SC88","url":"https://sc5nq93.com/home/register"},
    ]))

@app.route("/api/games", methods=["POST"])
def save_games():
    data = request.json
    save_json(GAMES_FILE, data)
    return jsonify({"ok": True})

# ============ API: TẠO TÀI KHOẢN ============
@app.route("/api/create-account", methods=["POST"])
def create_account():
    """
    Body:
    {
      "user_id": "...",
      "game_name": "CM88",
      "game_url": "https://...",
      "name": "NGUYEN VAN A",
      "bank": "1234567890",
      "bank_name": "MB BANK",
      "pin": "123456",
      "phone": "912345678",
      "proxy": "http://..." hoặc ""
    }
    """
    data = request.json or {}
    job_id = str(uuid.uuid4())
    JOBS[job_id] = {"status": "queued", "result": None, "error": None, "logs": []}

    # Chạy nền
    t = threading.Thread(target=_run_job, args=(job_id, data), daemon=True)
    t.start()

    return jsonify({"job_id": job_id})

def _run_job(job_id, data):
    try:
        JOBS[job_id]["status"] = "running"
        result = run_register_job(
            game_url=data["game_url"],
            name=data.get("name", ""),
            bank=data.get("bank", ""),
            bank_name=data.get("bank_name", ""),
            pin=data.get("pin", ""),
            phone=data.get("phone", ""),
            proxy=data.get("proxy", ""),
            on_log=lambda msg: JOBS[job_id]["logs"].append(msg)
        )
        JOBS[job_id]["status"] = "done"
        JOBS[job_id]["result"] = result
    except Exception as e:
        JOBS[job_id]["status"] = "error"
        JOBS[job_id]["error"] = str(e)

@app.route("/api/job/<job_id>", methods=["GET"])
def get_job(job_id):
    if job_id not in JOBS:
        return jsonify({"error": "Job not found"}), 404
    return jsonify(JOBS[job_id])

# ============ HEALTH ============
@app.route("/", methods=["GET"])
def health():
    return "HupTool Backend OK"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
