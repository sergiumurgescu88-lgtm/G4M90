#!/usr/bin/env python3
"""
Hermes Evening Telegram Summary
Trimite rezumatul zilei pe Telegram la 17:00 (Luni-Vineri)
Compară starea actuală cu snapshot-ul de dimineață.
"""

import json
import urllib.request
import urllib.error
from datetime import datetime, timedelta
from pathlib import Path

# Configurare
TELEGRAM_BOT_TOKEN = "8781537836:AAFy1sR-mWHmBADx7GOzSb1zNpm0TS8kdaM"
TELEGRAM_CHAT_ID = "7758960424"
PLAN_FILE = "/var/www/g4trade.online/data/g4_plan.json"
SNAPSHOT_FILE = "/var/www/g4trade.online/data/hermes_morning_snapshot.json"

# Sărbători legale România (2026-2027)
HOLIDAYS = {
    "2026-12-25", "2026-12-26",
    "2027-01-01", "2027-01-02",
    "2027-01-06", "2027-01-07",
    "2027-04-02", "2027-04-04", "2027-04-05", "2027-04-06",
    "2027-05-01",
    "2027-06-01",
    "2027-06-20", "2027-06-21",
    "2027-08-15",
    "2027-11-30",
    "2027-12-01",
}

def is_working_day(date_str):
    dt = datetime.strptime(date_str, "%Y-%m-%d")
    if dt.weekday() >= 5:
        return False
    if date_str in HOLIDAYS:
        return False
    return True

def get_current_working_day():
    today = datetime.now().strftime("%Y-%m-%d")
    start_date = datetime.strptime("2026-12-21", "%Y-%m-%d")
    today_dt = datetime.strptime(today, "%Y-%m-%d")
    
    working_day = 0
    current = start_date
    while current <= today_dt:
        if is_working_day(current.strftime("%Y-%m-%d")):
            working_day += 1
        current += timedelta(days=1)
    
    return min(working_day, 90)

def send_telegram_message(text):
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = json.dumps({
        "chat_id": TELEGRAM_CHAT_ID,
        "text": text,
        "parse_mode": "HTML"
    }).encode('utf-8')
    
    req = urllib.request.Request(
        url,
        data=payload,
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            result = json.loads(response.read().decode('utf-8'))
            return result.get('ok', False)
    except urllib.error.URLError as e:
        print(f"Eroare rețea Telegram: {e}")
        return False
    except Exception as e:
        print(f"Eroare generală: {e}")
        return False

def load_snapshot():
    """Încarcă snapshot-ul de dimineață"""
    try:
        with open(SNAPSHOT_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return None

def save_snapshot(plan_data, current_day):
    """Salvează snapshot-ul pentru comparare mâine dimineață"""
    snapshot = {
        "date": datetime.now().strftime("%Y-%m-%d"),
        "working_day": current_day,
        "tasks": {},
        "decisions": []
    }
    
    # Salvează statusurile task-urilor
    for week in plan_data.get('timeline', []):
        for task in week.get('daily_tasks', []):
            day = task.get('day')
            snapshot["tasks"][day] = task.get('status', 'planificat')
    
    # Salvează statusurile deciziilor
    for decision in plan_data.get('decisions', []):
        snapshot["decisions"].append({
            "id": decision.get('id'),
            "status": decision.get('status', 'pending'),
            "decision": decision.get('decision', '')
        })
    
    with open(SNAPSHOT_FILE, 'w', encoding='utf-8') as f:
        json.dump(snapshot, f, indent=2, ensure_ascii=False)

def build_evening_summary():
    """Construiește rezumatul de seară"""
    with open(PLAN_FILE, 'r', encoding='utf-8') as f:
        plan = json.load(f)
    
    current_day = get_current_working_day()
    today_str = datetime.now().strftime("%d.%m.%Y")
    weekday_ro = ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă", "Duminică"][datetime.now().weekday()]
    
    # Încarcă snapshot-ul de dimineață
    snapshot = load_snapshot()
    
    # Task-uri pentru ziua curentă
    tasks_today = []
    for week in plan.get('timeline', []):
        for task in week.get('daily_tasks', []):
            if task.get('day') == current_day:
                tasks_today.append(task)
    
    # Compară cu snapshot-ul
    tasks_completed = []
    tasks_remaining = []
    
    for task in tasks_today:
        task_text = task.get('task', 'N/A')
        current_status = task.get('status', 'planificat')
        
        if snapshot and str(current_day) in snapshot.get('tasks', {}):
            morning_status = snapshot['tasks'][str(current_day)]
            if current_status != morning_status and current_status == 'finalizat':
                tasks_completed.append(task_text)
            else:
                tasks_remaining.append(task_text)
        else:
            # Fără snapshot, arată statusul actual
            if current_status == 'finalizat':
                tasks_completed.append(task_text)
            else:
                tasks_remaining.append(task_text)
    
    # Decizii
    decisions_pending = [d for d in plan.get('decisions', []) if d.get('status') == 'pending']
    decisions_approved = [d for d in plan.get('decisions', []) if d.get('status') == 'approved']
    
    # Compară deciziile cu snapshot-ul
    decisions_newly_approved = []
    if snapshot:
        snapshot_approved_ids = {d['id'] for d in snapshot.get('decisions', []) if d['status'] == 'approved'}
        for dec in decisions_approved:
            if dec.get('id') not in snapshot_approved_ids:
                decisions_newly_approved.append(dec.get('decision', 'N/A'))
    
    # Construiește mesajul
    msg = f"🌙 <b>HERMES — Rezumatul Zilei (Ziua {current_day}/90)</b>\n"
    msg += f"📅 {today_str} · {weekday_ro}\n\n"
    
    # Task-uri finalizate
    if tasks_completed:
        msg += f"✅ <b>TASK-URI FINALIZATE AZI ({len(tasks_completed)}):</b>\n"
        for task in tasks_completed:
            msg += f"• {task}\n"
    else:
        msg += "✅ <b>TASK-URI FINALIZATE AZI:</b> Niciunul\n"
    
    msg += "\n"
    
    # Task-uri rămase
    if tasks_remaining:
        msg += f"⏳ <b>TASK-URI RĂMASE ({len(tasks_remaining)}):</b>\n"
        for task in tasks_remaining:
            msg += f"• {task}\n"
    else:
        msg += "⏳ <b>TASK-URI RĂMASE:</b> Toate task-urile zilei au fost finalizate!\n"
    
    msg += "\n"
    
    # Decizii aprobate azi
    if decisions_newly_approved:
        msg += f"📋 <b>DECIZII REZOLVATE AZI ({len(decisions_newly_approved)}):</b>\n"
        for dec in decisions_newly_approved:
            msg += f"• {dec}\n"
    else:
        msg += "📋 <b>DECIZII REZOLVATE AZI:</b> Niciuna\n"
    
    msg += "\n"
    
    # Decizii pending
    if decisions_pending:
        msg += f"⏳ <b>DECIZII PENDING ({len(decisions_pending)}):</b>\n"
        for i, dec in enumerate(decisions_pending[:3], 1):
            deadline = dec.get('deadline', 'N/A')
            msg += f"• #{i} {dec.get('decision', 'N/A')} ({deadline})\n"
        if len(decisions_pending) > 3:
            msg += f"  ... și încă {len(decisions_pending) - 3}\n"
    
    msg += "\n"
    
    # Status final
    progress_pct = int(current_day / 90 * 100)
    msg += f"📊 <b>STATUS FINAL:</b>\n"
    msg += f"• Progres: {current_day}/90 zile ({progress_pct}%)\n"
    msg += f"• Task-uri finalizate azi: {len(tasks_completed)}\n"
    msg += f"• Decizii aprobate azi: {len(decisions_newly_approved)}\n"
    msg += f"• Decizii pending: {len(decisions_pending)}\n\n"
    msg += "━━━━━━━━━━━━━━━━━━━━\n"
    msg += "🌙 <i>Rezumat generat automat de Hermes Bot · g4trade.online</i>"
    
    # Salvează snapshot-ul pentru mâine
    save_snapshot(plan, current_day)
    
    return msg

if __name__ == "__main__":
    summary = build_evening_summary()
    success = send_telegram_message(summary)
    if success:
        print("✅ Rezumatul de seară a fost trimis pe Telegram.")
    else:
        print("❌ Eroare la trimiterea rezumatului de seară.")
