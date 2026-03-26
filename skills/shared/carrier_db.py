"""
Shared SQLite database for freight broker AI skills.
DB path: ~/.freight-broker/freight.db
"""
import sqlite3
import json
import os
from datetime import datetime
from pathlib import Path

DB_DIR = Path.home() / ".freight-broker"
DB_PATH = DB_DIR / "freight.db"


def get_connection():
    DB_DIR.mkdir(exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    _init_schema(conn)
    return conn


def _init_schema(conn):
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS loads (
            id TEXT PRIMARY KEY,
            lane TEXT,
            origin TEXT,
            destination TEXT,
            equipment TEXT,
            rate REAL,
            carrier_id TEXT,
            shipper_id TEXT,
            status TEXT DEFAULT 'active',
            pickup_date TEXT,
            delivery_date TEXT,
            created_at TEXT
        );

        CREATE TABLE IF NOT EXISTS carriers (
            id TEXT PRIMARY KEY,
            mc_number TEXT UNIQUE,
            dot_number TEXT,
            name TEXT,
            contact_phone TEXT,
            contact_email TEXT,
            authority_status TEXT,
            safety_rating TEXT,
            insurance_expiry TEXT,
            last_vetted_at TEXT,
            vetting_notes TEXT,
            performance_score REAL DEFAULT 0,
            on_time_rate REAL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS shippers (
            id TEXT PRIMARY KEY,
            name TEXT,
            contact_name TEXT,
            contact_email TEXT,
            contact_phone TEXT,
            payment_terms TEXT DEFAULT 'Net 30',
            avg_days_to_pay REAL DEFAULT 0,
            last_contact_date TEXT
        );

        CREATE TABLE IF NOT EXISTS invoices (
            id TEXT PRIMARY KEY,
            load_id TEXT,
            invoice_number TEXT UNIQUE,
            amount REAL,
            sent_at TEXT,
            due_date TEXT,
            status TEXT DEFAULT 'sent',
            paid_at TEXT
        );

        CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY,
            load_id TEXT,
            type TEXT,
            file_path TEXT,
            parsed_data TEXT,
            received_at TEXT
        );

        CREATE TABLE IF NOT EXISTS rate_history (
            id TEXT PRIMARY KEY,
            lane TEXT,
            equipment TEXT,
            rate REAL,
            carrier_id TEXT,
            date TEXT,
            margin REAL
        );

        CREATE TABLE IF NOT EXISTS quotes (
            id TEXT PRIMARY KEY,
            load_id TEXT,
            shipper_id TEXT,
            suggested_rate REAL,
            actual_rate REAL,
            margin REAL,
            status TEXT DEFAULT 'pending',
            created_at TEXT
        );

        CREATE TABLE IF NOT EXISTS appointments (
            id TEXT PRIMARY KEY,
            load_id TEXT,
            type TEXT,
            date_time TEXT,
            confirmed INTEGER DEFAULT 0,
            reminders_sent INTEGER DEFAULT 0,
            carrier_contact TEXT,
            shipper_contact TEXT
        );

        CREATE TABLE IF NOT EXISTS market_trends (
            id TEXT PRIMARY KEY,
            lane TEXT,
            equipment TEXT,
            current_rate REAL,
            week_change REAL,
            volume_trend TEXT,
            last_updated TEXT
        );

        CREATE TABLE IF NOT EXISTS seen_loads (
            source_id TEXT PRIMARY KEY,
            first_seen TEXT
        );
    """)
    conn.commit()


def save_load(load: dict) -> str:
    conn = get_connection()
    load.setdefault("id", f"LOAD-{datetime.now().strftime('%Y%m%d%H%M%S%f')[:18]}")
    load.setdefault("created_at", datetime.now().isoformat())
    conn.execute("""
        INSERT OR REPLACE INTO loads
        (id, lane, origin, destination, equipment, rate, carrier_id, shipper_id,
         status, pickup_date, delivery_date, created_at)
        VALUES (:id, :lane, :origin, :destination, :equipment, :rate, :carrier_id,
                :shipper_id, :status, :pickup_date, :delivery_date, :created_at)
    """, load)
    conn.commit()
    return load["id"]


def get_load(load_id: str) -> dict | None:
    conn = get_connection()
    row = conn.execute("SELECT * FROM loads WHERE id = ?", (load_id,)).fetchone()
    return dict(row) if row else None


def mark_load_seen(source_id: str):
    conn = get_connection()
    conn.execute(
        "INSERT OR IGNORE INTO seen_loads (source_id, first_seen) VALUES (?, ?)",
        (source_id, datetime.now().isoformat())
    )
    conn.commit()


def is_load_seen(source_id: str) -> bool:
    conn = get_connection()
    row = conn.execute("SELECT 1 FROM seen_loads WHERE source_id = ?", (source_id,)).fetchone()
    return row is not None


def save_carrier(carrier: dict) -> str:
    conn = get_connection()
    carrier.setdefault("id", f"CARRIER-{carrier.get('mc_number', 'UNKNOWN')}")
    conn.execute("""
        INSERT OR REPLACE INTO carriers
        (id, mc_number, dot_number, name, contact_phone, contact_email,
         authority_status, safety_rating, insurance_expiry, last_vetted_at, vetting_notes)
        VALUES (:id, :mc_number, :dot_number, :name, :contact_phone, :contact_email,
                :authority_status, :safety_rating, :insurance_expiry, :last_vetted_at, :vetting_notes)
    """, carrier)
    conn.commit()
    return carrier["id"]


def get_carrier_by_mc(mc_number: str) -> dict | None:
    conn = get_connection()
    row = conn.execute("SELECT * FROM carriers WHERE mc_number = ?", (mc_number,)).fetchone()
    return dict(row) if row else None


def save_rate(lane: str, equipment: str, rate: float, margin: float, carrier_id: str = None):
    conn = get_connection()
    rate_id = f"RATE-{datetime.now().strftime('%Y%m%d%H%M%S%f')[:18]}"
    conn.execute("""
        INSERT INTO rate_history (id, lane, equipment, rate, carrier_id, date, margin)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (rate_id, lane, equipment, rate, carrier_id, datetime.now().isoformat(), margin))
    conn.commit()


def get_rate_history(lane: str, equipment: str = None, limit: int = 20) -> list:
    conn = get_connection()
    if equipment:
        rows = conn.execute(
            "SELECT * FROM rate_history WHERE lane LIKE ? AND equipment = ? ORDER BY date DESC LIMIT ?",
            (f"%{lane}%", equipment, limit)
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM rate_history WHERE lane LIKE ? ORDER BY date DESC LIMIT ?",
            (f"%{lane}%", limit)
        ).fetchall()
    return [dict(r) for r in rows]


def save_invoice(invoice: dict) -> str:
    conn = get_connection()
    invoice.setdefault("id", f"INV-{datetime.now().strftime('%Y%m%d%H%M%S%f')[:18]}")
    conn.execute("""
        INSERT OR REPLACE INTO invoices
        (id, load_id, invoice_number, amount, sent_at, due_date, status, paid_at)
        VALUES (:id, :load_id, :invoice_number, :amount, :sent_at, :due_date, :status, :paid_at)
    """, invoice)
    conn.commit()
    return invoice["id"]


def get_pending_invoices(days_threshold: int = 0) -> list:
    conn = get_connection()
    rows = conn.execute(
        "SELECT * FROM invoices WHERE status != 'paid' ORDER BY sent_at ASC"
    ).fetchall()
    return [dict(r) for r in rows]


def save_appointment(apt: dict) -> str:
    conn = get_connection()
    apt.setdefault("id", f"APT-{datetime.now().strftime('%Y%m%d%H%M%S%f')[:18]}")
    conn.execute("""
        INSERT OR REPLACE INTO appointments
        (id, load_id, type, date_time, confirmed, reminders_sent, carrier_contact, shipper_contact)
        VALUES (:id, :load_id, :type, :date_time, :confirmed, :reminders_sent, :carrier_contact, :shipper_contact)
    """, apt)
    conn.commit()
    return apt["id"]


def get_upcoming_appointments(hours: int = 48) -> list:
    from datetime import timedelta
    conn = get_connection()
    now = datetime.now()
    cutoff = (now + timedelta(hours=hours)).isoformat()
    rows = conn.execute(
        "SELECT * FROM appointments WHERE date_time BETWEEN ? AND ? ORDER BY date_time ASC",
        (now.isoformat(), cutoff)
    ).fetchall()
    return [dict(r) for r in rows]


if __name__ == "__main__":
    conn = get_connection()
    print(f"DB initialized at: {DB_PATH}")
    tables = conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
    print(f"Tables: {[t[0] for t in tables]}")
