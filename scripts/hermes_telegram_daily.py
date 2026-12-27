#!/usr/bin/env python3
"""
Hermes Daily Telegram Notifications
Trimite raport zilnic pe Telegram la 10:00 (Luni-Vineri)
Folosește urllib (standard library) — zero dependențe externe.
"""

import json
import urllib.request
import urllib.error
from datetime import datetime, timedelta

# Configurare
TELEGRAM_BOT_TOKEN = "8781537836:AAFy1sR-mWHmBADx7GOzSb1zNpm0TS8kdaM"
TELEGRAM_CHAT_ID = "7758960424"
PLAN_FILE = "/var/www/g4trade.online/data/g4_plan.json"

# Sărbători legale România (2026-2027)
HOLIDAYS = {
    "2026-12-25", "2026-12-26",
    "2027-01-01", "2027-01-02",
    "2027-01-06", "2027-01-07",
    "2027-04-02", "2027-04-04", "2027-04-05", "2027-04-06",  # Paște 2027
    "2027-05-01",  # 1 Mai
    "2027-06-01",  # Ziua Copilului
    "2027-06-20", "2027-06-21",  # Rusalii 2027
    "2027-08-15",  # Adormirea Maicii Domnului
    "2027-11-30",  # Sf. Andrei
    "2027-12-01",  # Ziua Națională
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

def build_daily_report():
    with open(PLAN_FILE, 'r', encoding='utf-8') as f:
        plan = json.load(f)
    
    current_day = get_current_working_day()
    today_str = datetime.now().strftime("%d.%m.%Y")
    weekday_ro = ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă", "Duminică"][datetime.now().weekday()]
    
    # Task-uri pentru ziua curentă
    tasks_today = []
    for week in plan.get('timeline', []):
        for task in week.get('daily_tasks', []):
            if task.get('day') == current_day:
                tasks_today.append(task)
    
    # Decizii pending
    decisions_pending = []
    for decision in plan.get('decisions', []):
        if decision.get('status') == 'pending':
            decisions_pending.append(decision)
    
    # Mesaj HTML
    msg = f"🤖 <b>HERMES — Raport Zilnic (Ziua {current_day}/90)</b>\n"
    msg += f"📅 {today_str} · {weekday_ro}\n\n"
    
    # Task-uri Sergiu
    if tasks_today:
        msg += f"👤 <b>SERGIU (Observator/Execuție) — {len(tasks_today)} task-uri azi:</b>\n"
        for task in tasks_today:
            status_icon = "⏳" if task.get('status') == 'planificat' else "✅"
            msg += f"{status_icon} {task.get('task', 'N/A')}\n"
    else:
        msg += f"👤 <b>SERGIU:</b> Niciun task planificat pentru ziua {current_day}.\n"
    
    msg += "\n"
    
    # Decizii Ionuț
    if decisions_pending:
        msg += f"👔 <b>IONUȚ (Owner/Aprobări) — {len(decisions_pending)} decizii pending:</b>\n"
        for i, dec in enumerate(decisions_pending[:5], 1):
            deadline = dec.get('deadline', 'N/A')
            decision_text = dec.get('decision', 'N/A')
            msg += f"⏳ #{i} {decision_text} ({deadline})\n"
        if len(decisions_pending) > 5:
            msg += f"   ... și încă {len(decisions_pending) - 5} decizii\n"
    else:
        msg += "👔 <b>IONUȚ:</b> Nicio decizie pending.\n"
    
    msg += "\n"
    
    # Status general
    progress_pct = int(current_day / 90 * 100)
    msg += f"📊 <b>STATUS GENERAL:</b>\n"
    msg += f"• Progres: {current_day}/90 zile ({progress_pct}%)\n"
    msg += f"• Decizii pending: {len(decisions_pending)}\n"
    msg += f"• Task-uri azi: {len(tasks_today)}\n\n"
    msg += "━━━━━━━━━━━━━━━━━━━━\n"
    msg += "🤖 <i>Generat automat de Hermes Bot · g4trade.online</i>"
    
    return msg

if __name__ == "__main__":
    report = build_daily_report()
    success = send_telegram_message(report)
    if success:
        print("✅ Raportul zilnic a fost trimis pe Telegram.")
    else:
        print("❌ Eroare la trimiterea raportului pe Telegram.")
