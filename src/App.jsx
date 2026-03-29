import { useState, useEffect, useCallback } from "react";

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_EVENT_TYPES = [
  { id: 1, name: "Quick Sync", duration: 15, slug: "quick-sync", color: "#6366f1", description: "A short 15-minute catch-up call" },
  { id: 2, name: "Deep Dive Session", duration: 60, slug: "deep-dive", color: "#0ea5e9", description: "60-minute detailed discussion" },
  { id: 3, name: "Coffee Chat", duration: 30, slug: "coffee-chat", color: "#f59e0b", description: "Casual 30-minute conversation" },
];

const SEED_AVAILABILITY = {
  timezone: "Asia/Kolkata",
  days: {
    Mon: { enabled: true, start: "09:00", end: "17:00" },
    Tue: { enabled: true, start: "09:00", end: "17:00" },
    Wed: { enabled: true, start: "09:00", end: "17:00" },
    Thu: { enabled: true, start: "09:00", end: "17:00" },
    Fri: { enabled: true, start: "09:00", end: "17:00" },
    Sat: { enabled: false, start: "10:00", end: "14:00" },
    Sun: { enabled: false, start: "10:00", end: "14:00" },
  },
};

const today = new Date();
const SEED_MEETINGS = [
  {
    id: 1, eventTypeId: 1, eventTypeName: "Quick Sync", duration: 15,
    inviteeName: "Priya Sharma", inviteeEmail: "priya@example.com",
    date: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2)),
    time: "10:00", status: "upcoming", color: "#6366f1",
  },
  {
    id: 2, eventTypeId: 2, eventTypeName: "Deep Dive Session", duration: 60,
    inviteeName: "Arjun Mehta", inviteeEmail: "arjun@example.com",
    date: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5)),
    time: "14:00", status: "upcoming", color: "#0ea5e9",
  },
  {
    id: 3, eventTypeId: 3, eventTypeName: "Coffee Chat", duration: 30,
    inviteeName: "Sneha Patel", inviteeEmail: "sneha@example.com",
    date: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3)),
    time: "11:30", status: "past", color: "#f59e0b",
  },
  {
    id: 4, eventTypeId: 1, eventTypeName: "Quick Sync", duration: 15,
    inviteeName: "Vikram Singh", inviteeEmail: "vikram@example.com",
    date: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7)),
    time: "09:00", status: "past", color: "#6366f1",
  },
];

function formatDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDisplayDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function formatTime(t) {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

function generateTimeSlots(start, end, durationMins, bookedTimes) {
  const slots = [];
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  let cur = sh * 60 + sm;
  const endMin = eh * 60 + em;
  while (cur + durationMins <= endMin) {
    const hh = Math.floor(cur / 60);
    const mm = cur % 60;
    const timeStr = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    slots.push({ time: timeStr, booked: bookedTimes.includes(timeStr) });
    cur += durationMins;
  }
  return slots;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const WEEKDAYS = ["Su","Mo","Tu","We","Th","Fr","Sa"];

// ─── Styles ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #f7f6f3;
    --surface: #ffffff;
    --surface2: #f0ede8;
    --border: #e2ddd6;
    --text: #1a1714;
    --text2: #6b6560;
    --text3: #a09a94;
    --accent: #1a1714;
    --accent-fg: #ffffff;
    --indigo: #5b5bd6;
    --indigo-light: #eeeeff;
    --green: #18a779;
    --green-light: #e8f8f2;
    --red: #d94f3d;
    --red-light: #fdf0ee;
    --amber: #d97706;
    --amber-light: #fef9ec;
    --sky: #0284c7;
    --radius: 14px;
    --radius-sm: 8px;
    --shadow: 0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04);
    --shadow-lg: 0 8px 32px rgba(0,0,0,0.10);
  }

  html { font-size: 15px; }
  body { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; }

  h1, h2, h3, h4, h5 { font-family: 'Syne', sans-serif; letter-spacing: -0.02em; }

  .app { display: flex; min-height: 100vh; }

  /* Sidebar */
  .sidebar {
    width: 240px; min-height: 100vh; background: var(--surface);
    border-right: 1px solid var(--border); display: flex; flex-direction: column;
    position: fixed; top: 0; left: 0; bottom: 0; z-index: 100;
    padding: 0 0 24px;
  }
  .sidebar-logo {
    padding: 24px 20px 20px;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 10px;
  }
  .logo-mark {
    width: 32px; height: 32px; background: var(--accent);
    border-radius: 10px; display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .logo-mark svg { width: 18px; height: 18px; }
  .logo-text { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 1.1rem; letter-spacing: -0.03em; }
  .logo-badge { font-size: 0.6rem; background: var(--indigo); color: white; padding: 1px 5px; border-radius: 4px; font-weight: 600; font-family: 'DM Sans', sans-serif; vertical-align: super; }

  .sidebar-nav { flex: 1; padding: 16px 12px; display: flex; flex-direction: column; gap: 2px; }
  .nav-item {
    display: flex; align-items: center; gap: 10px; padding: 9px 12px;
    border-radius: var(--radius-sm); cursor: pointer; font-size: 0.9rem; font-weight: 500;
    color: var(--text2); transition: all 0.15s; border: none; background: none; width: 100%; text-align: left;
  }
  .nav-item:hover { background: var(--surface2); color: var(--text); }
  .nav-item.active { background: var(--accent); color: white; }
  .nav-item svg { width: 18px; height: 18px; flex-shrink: 0; opacity: 0.8; }
  .nav-item.active svg { opacity: 1; }

  .sidebar-footer { padding: 12px; border-top: 1px solid var(--border); }
  .user-card {
    display: flex; align-items: center; gap: 10px; padding: 8px 10px;
    border-radius: var(--radius-sm); background: var(--surface2);
  }
  .user-avatar {
    width: 34px; height: 34px; border-radius: 50%; background: var(--accent);
    display: flex; align-items: center; justify-content: center; color: white;
    font-family: 'Syne', sans-serif; font-weight: 700; font-size: 0.85rem; flex-shrink: 0;
  }
  .user-name { font-weight: 600; font-size: 0.85rem; }
  .user-handle { font-size: 0.75rem; color: var(--text3); }

  /* Main content */
  .main { margin-left: 240px; flex: 1; min-height: 100vh; }

  /* Page header */
  .page-header {
    background: var(--surface); border-bottom: 1px solid var(--border);
    padding: 24px 36px; display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 50;
  }
  .page-title { font-size: 1.4rem; font-weight: 700; }
  .page-subtitle { font-size: 0.85rem; color: var(--text2); margin-top: 2px; }

  /* Buttons */
  .btn {
    display: inline-flex; align-items: center; gap: 7px; padding: 9px 18px;
    border-radius: var(--radius-sm); font-family: 'DM Sans', sans-serif; font-size: 0.875rem; font-weight: 500;
    cursor: pointer; border: none; transition: all 0.15s; text-decoration: none; white-space: nowrap;
  }
  .btn svg { width: 16px; height: 16px; }
  .btn-primary { background: var(--accent); color: white; }
  .btn-primary:hover { opacity: 0.88; transform: translateY(-1px); }
  .btn-secondary { background: var(--surface); color: var(--text); border: 1px solid var(--border); }
  .btn-secondary:hover { background: var(--surface2); }
  .btn-ghost { background: transparent; color: var(--text2); padding: 7px 12px; }
  .btn-ghost:hover { background: var(--surface2); color: var(--text); }
  .btn-danger { background: var(--red-light); color: var(--red); }
  .btn-danger:hover { background: #fae0dc; }
  .btn-sm { padding: 6px 12px; font-size: 0.8rem; }
  .btn-icon { padding: 8px; border-radius: 8px; }

  /* Content area */
  .content { padding: 32px 36px; }

  /* Cards */
  .card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); box-shadow: var(--shadow);
  }
  .card-header { padding: 20px 24px; border-bottom: 1px solid var(--border); }
  .card-body { padding: 24px; }

  /* Event Type Cards */
  .event-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
  .event-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    overflow: hidden; transition: all 0.2s; cursor: default;
    box-shadow: var(--shadow);
  }
  .event-card:hover { box-shadow: var(--shadow-lg); transform: translateY(-2px); }
  .event-card-accent { height: 4px; }
  .event-card-body { padding: 20px; }
  .event-card-name { font-size: 1rem; font-weight: 700; margin-bottom: 6px; }
  .event-card-meta { font-size: 0.82rem; color: var(--text2); display: flex; align-items: center; gap: 6px; margin-bottom: 10px; }
  .event-card-desc { font-size: 0.83rem; color: var(--text2); line-height: 1.5; min-height: 36px; }
  .event-card-footer { padding: 14px 20px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; background: var(--surface2); }
  .event-card-slug { font-size: 0.78rem; color: var(--text3); font-family: monospace; }
  .event-card-actions { display: flex; gap: 4px; }

  /* Badge */
  .badge {
    display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px;
    border-radius: 20px; font-size: 0.75rem; font-weight: 600; font-family: 'DM Sans', sans-serif;
  }
  .badge-indigo { background: var(--indigo-light); color: var(--indigo); }
  .badge-green { background: var(--green-light); color: var(--green); }
  .badge-amber { background: var(--amber-light); color: var(--amber); }
  .badge-red { background: var(--red-light); color: var(--red); }

  /* Modal */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 1000;
    display: flex; align-items: center; justify-content: center; padding: 20px;
    animation: fadeIn 0.15s ease;
  }
  .modal {
    background: var(--surface); border-radius: var(--radius); width: 100%; max-width: 480px;
    max-height: 90vh; overflow-y: auto; box-shadow: var(--shadow-lg);
    animation: slideUp 0.2s ease;
  }
  .modal-header { padding: 24px 24px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
  .modal-title { font-size: 1.1rem; font-weight: 700; }
  .modal-body { padding: 24px; }
  .modal-footer { padding: 16px 24px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 10px; }

  @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } }

  /* Form */
  .form-group { margin-bottom: 18px; }
  .form-label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 6px; color: var(--text); }
  .form-hint { font-size: 0.78rem; color: var(--text3); margin-top: 4px; }
  .form-input {
    width: 100%; padding: 9px 14px; border: 1.5px solid var(--border); border-radius: var(--radius-sm);
    font-family: 'DM Sans', sans-serif; font-size: 0.9rem; background: var(--surface);
    color: var(--text); transition: border-color 0.15s; outline: none;
  }
  .form-input:focus { border-color: var(--accent); }
  .form-input::placeholder { color: var(--text3); }
  .form-select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b6560' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; padding-right: 36px; }

  /* Availability grid */
  .avail-row { display: flex; align-items: center; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--border); }
  .avail-row:last-child { border-bottom: none; }
  .avail-day-label { width: 60px; font-weight: 600; font-size: 0.9rem; }
  .avail-times { display: flex; align-items: center; gap: 10px; flex: 1; }
  .avail-times .form-input { width: 130px; }
  .avail-separator { color: var(--text3); font-size: 0.85rem; }

  /* Toggle */
  .toggle { position: relative; width: 40px; height: 22px; flex-shrink: 0; }
  .toggle input { opacity: 0; width: 0; height: 0; }
  .toggle-slider {
    position: absolute; inset: 0; background: var(--border); border-radius: 22px;
    cursor: pointer; transition: 0.2s;
  }
  .toggle-slider::before {
    content: ''; position: absolute; width: 16px; height: 16px; left: 3px; top: 3px;
    background: white; border-radius: 50%; transition: 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }
  .toggle input:checked + .toggle-slider { background: var(--accent); }
  .toggle input:checked + .toggle-slider::before { transform: translateX(18px); }

  /* Calendar */
  .booking-layout { display: flex; gap: 0; background: var(--surface); border-radius: var(--radius); border: 1px solid var(--border); overflow: hidden; box-shadow: var(--shadow-lg); }
  .booking-left { width: 280px; padding: 32px 28px; border-right: 1px solid var(--border); background: var(--surface2); }
  .booking-right { flex: 1; padding: 32px; }
  .booking-event-name { font-size: 1.4rem; font-weight: 800; margin-bottom: 8px; }
  .booking-meta { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; color: var(--text2); margin-bottom: 6px; }
  .booking-meta svg { width: 15px; height: 15px; }
  .booking-divider { height: 1px; background: var(--border); margin: 20px 0; }

  .cal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
  .cal-month { font-family: 'Syne', sans-serif; font-size: 1rem; font-weight: 700; }
  .cal-nav { display: flex; gap: 4px; }
  .cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; }
  .cal-day-header { text-align: center; font-size: 0.72rem; font-weight: 700; color: var(--text3); padding: 4px 0; text-transform: uppercase; letter-spacing: 0.05em; }
  .cal-day {
    aspect-ratio: 1; display: flex; align-items: center; justify-content: center;
    border-radius: 8px; font-size: 0.85rem; cursor: pointer; transition: all 0.12s;
    border: none; background: none; font-family: 'DM Sans', sans-serif;
  }
  .cal-day.empty { cursor: default; }
  .cal-day.disabled { color: var(--text3); cursor: not-allowed; }
  .cal-day.available { color: var(--text); font-weight: 500; }
  .cal-day.available:hover { background: var(--surface); border: 1.5px solid var(--accent); }
  .cal-day.selected { background: var(--accent); color: white; font-weight: 600; }
  .cal-day.today { font-weight: 700; }
  .cal-day.today:not(.selected) { color: var(--indigo); }

  .time-slots-header { font-size: 0.88rem; font-weight: 600; color: var(--text2); margin-bottom: 14px; }
  .time-slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px; max-height: 320px; overflow-y: auto; }
  .time-slot {
    padding: 10px 8px; border: 1.5px solid var(--border); border-radius: var(--radius-sm);
    text-align: center; font-size: 0.85rem; font-weight: 500; cursor: pointer;
    transition: all 0.12s; background: var(--surface); color: var(--text);
  }
  .time-slot:hover { border-color: var(--accent); color: var(--accent); background: var(--indigo-light); }
  .time-slot.selected { background: var(--accent); color: white; border-color: var(--accent); }
  .time-slot.booked { background: var(--surface2); color: var(--text3); cursor: not-allowed; border-style: dashed; }

  /* Meetings */
  .meetings-tabs { display: flex; gap: 0; background: var(--surface2); border-radius: 10px; padding: 3px; width: fit-content; margin-bottom: 24px; }
  .tab-btn {
    padding: 8px 20px; border-radius: 8px; font-size: 0.875rem; font-weight: 500;
    cursor: pointer; border: none; background: none; transition: all 0.15s; font-family: 'DM Sans', sans-serif;
    color: var(--text2);
  }
  .tab-btn.active { background: var(--surface); color: var(--text); font-weight: 600; box-shadow: var(--shadow); }

  .meeting-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 20px 24px; display: flex; align-items: center; gap: 20px;
    transition: all 0.15s; box-shadow: var(--shadow);
  }
  .meeting-card:hover { box-shadow: var(--shadow-lg); }
  .meeting-color-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
  .meeting-info { flex: 1; }
  .meeting-title { font-weight: 700; font-size: 0.95rem; margin-bottom: 4px; }
  .meeting-details { font-size: 0.83rem; color: var(--text2); display: flex; gap: 14px; }
  .meeting-detail { display: flex; align-items: center; gap: 5px; }
  .meeting-detail svg { width: 13px; height: 13px; }
  .meeting-actions { display: flex; gap: 8px; align-items: center; }
  .meeting-list { display: flex; flex-direction: column; gap: 10px; }

  /* Booking confirmation */
  .confirmation-wrap { display: flex; align-items: center; justify-content: center; min-height: 80vh; }
  .confirmation-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 48px 40px; max-width: 460px; width: 100%; text-align: center; box-shadow: var(--shadow-lg); }
  .confirmation-icon { width: 64px; height: 64px; background: var(--green-light); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; }
  .confirmation-title { font-size: 1.6rem; font-weight: 800; margin-bottom: 8px; }
  .confirmation-sub { color: var(--text2); font-size: 0.9rem; margin-bottom: 28px; }
  .confirmation-details { background: var(--surface2); border-radius: var(--radius-sm); padding: 20px; text-align: left; margin-bottom: 24px; }
  .confirmation-row { display: flex; gap: 12px; padding: 7px 0; font-size: 0.875rem; }
  .confirmation-row:not(:last-child) { border-bottom: 1px solid var(--border); }
  .confirmation-row-label { color: var(--text3); width: 90px; flex-shrink: 0; font-weight: 500; }
  .confirmation-row-val { color: var(--text); font-weight: 500; }

  /* Empty state */
  .empty-state { text-align: center; padding: 64px 20px; }
  .empty-icon { width: 56px; height: 56px; background: var(--surface2); border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
  .empty-icon svg { width: 26px; height: 26px; color: var(--text3); }
  .empty-title { font-size: 1.05rem; font-weight: 700; margin-bottom: 6px; }
  .empty-sub { font-size: 0.875rem; color: var(--text2); }

  /* Public page */
  .public-header { background: var(--surface); border-bottom: 1px solid var(--border); padding: 16px 36px; display: flex; align-items: center; gap: 10px; }
  .public-content { max-width: 900px; margin: 40px auto; padding: 0 20px; }
  .public-profile { text-align: center; margin-bottom: 40px; }
  .public-avatar { width: 72px; height: 72px; border-radius: 50%; background: var(--accent); display: flex; align-items: center; justify-content: center; color: white; font-family: 'Syne', sans-serif; font-weight: 800; font-size: 1.5rem; margin: 0 auto 14px; }
  .public-name { font-size: 1.5rem; font-weight: 800; margin-bottom: 4px; }
  .public-bio { font-size: 0.9rem; color: var(--text2); }
  .public-events-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
  .public-event-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 22px; cursor: pointer; transition: all 0.2s; box-shadow: var(--shadow);
    text-decoration: none; color: inherit; display: block;
  }
  .public-event-card:hover { box-shadow: var(--shadow-lg); transform: translateY(-2px); }
  .public-event-dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; margin-bottom: 12px; }
  .public-event-name { font-size: 1rem; font-weight: 700; margin-bottom: 6px; }
  .public-event-meta { font-size: 0.82rem; color: var(--text2); display: flex; align-items: center; gap: 6px; }

  /* Color picker */
  .color-swatches { display: flex; gap: 8px; flex-wrap: wrap; }
  .color-swatch { width: 26px; height: 26px; border-radius: 50%; cursor: pointer; transition: transform 0.15s; border: 2px solid transparent; }
  .color-swatch:hover, .color-swatch.selected { transform: scale(1.2); border-color: var(--text); }

  /* Stats */
  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
  .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px 24px; box-shadow: var(--shadow); }
  .stat-label { font-size: 0.8rem; font-weight: 600; color: var(--text3); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; }
  .stat-value { font-family: 'Syne', sans-serif; font-size: 2rem; font-weight: 800; }

  /* Timezone row */
  .tz-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid var(--border); margin-bottom: 8px; }

  /* Divider */
  .section-divider { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text3); margin: 28px 0 14px; }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 8px; }

  /* Responsive */
  @media (max-width: 768px) {
    .sidebar { transform: translateX(-100%); }
    .main { margin-left: 0; }
    .content { padding: 20px; }
    .page-header { padding: 16px 20px; }
    .booking-layout { flex-direction: column; }
    .booking-left { width: 100%; border-right: none; border-bottom: 1px solid var(--border); }
    .stats-row { grid-template-columns: 1fr; }
  }
`;

const COLORS = ["#5b5bd6","#0ea5e9","#18a779","#f59e0b","#d94f3d","#8b5cf6","#ec4899","#64748b"];

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 18, color = "currentColor" }) => {
  const paths = {
    calendar: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></>,
    edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    check: <polyline points="20 6 9 17 4 12"/>,
    chevLeft: <polyline points="15 18 9 12 15 6"/>,
    chevRight: <polyline points="9 18 15 12 9 6"/>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    mail: <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></>,
    globe: <><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
    list: <><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>,
    arrow: <><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></>,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("event-types");
  const [eventTypes, setEventTypes] = useState(SEED_EVENT_TYPES);
  const [availability, setAvailability] = useState(SEED_AVAILABILITY);
  const [meetings, setMeetings] = useState(SEED_MEETINGS);
  const [bookingState, setBookingState] = useState(null); // {eventType, date, time, confirmation}
  const [modal, setModal] = useState(null); // {type, data}

  // Public booking page flow
  if (page === "public") {
    return <PublicPage eventTypes={eventTypes} onBack={() => setPage("event-types")} onBook={(et) => { setBookingState({ eventType: et, step: "calendar" }); setPage("book"); }} />;
  }
  if (page === "book" && bookingState) {
    return (
      <BookingPage
        bookingState={bookingState}
        availability={availability}
        meetings={meetings}
        setBookingState={setBookingState}
        onConfirm={(booking) => {
          const newMeeting = {
            id: Date.now(), eventTypeId: bookingState.eventType.id,
            eventTypeName: bookingState.eventType.name, duration: bookingState.eventType.duration,
            inviteeName: booking.name, inviteeEmail: booking.email,
            date: bookingState.date, time: bookingState.time, status: "upcoming",
            color: bookingState.eventType.color,
          };
          setMeetings(m => [newMeeting, ...m]);
          setBookingState({ ...bookingState, step: "confirmed", booking });
        }}
        onBack={() => { setBookingState(null); setPage("public"); }}
        onHome={() => { setBookingState(null); setPage("event-types"); }}
      />
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <Sidebar page={page} setPage={setPage} />
        <div className="main">
          {page === "event-types" && (
            <EventTypesPage
              eventTypes={eventTypes} setEventTypes={setEventTypes}
              modal={modal} setModal={setModal}
              onViewPublic={() => setPage("public")}
            />
          )}
          {page === "availability" && (
            <AvailabilityPage availability={availability} setAvailability={setAvailability} />
          )}
          {page === "meetings" && (
            <MeetingsPage meetings={meetings} setMeetings={setMeetings} />
          )}
        </div>
      </div>
    </>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ page, setPage }) {
  const nav = [
    { id: "event-types", label: "Event Types", icon: "list" },
    { id: "availability", label: "Availability", icon: "clock" },
    { id: "meetings", label: "Meetings", icon: "calendar" },
  ];
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
        </div>
        <div>
          <span className="logo-text">SlotSync</span>
          <span className="logo-badge">BETA</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {nav.map(n => (
          <button key={n.id} className={`nav-item${page === n.id ? " active" : ""}`} onClick={() => setPage(n.id)}>
            <Icon name={n.icon} size={17} />
            {n.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">NP</div>
          <div>
            <div className="user-name">Nandini Pundhir</div>
            <div className="user-handle">slotSync.co/nandini</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ─── Event Types Page ─────────────────────────────────────────────────────────
function EventTypesPage({ eventTypes, setEventTypes, modal, setModal, onViewPublic }) {
  const openCreate = () => setModal({ type: "event", data: null });
  const openEdit = (et) => setModal({ type: "event", data: et });
  const handleDelete = (id) => setEventTypes(prev => prev.filter(e => e.id !== id));
  const handleSave = (et) => {
    if (et.id) setEventTypes(prev => prev.map(e => e.id === et.id ? et : e));
    else setEventTypes(prev => [...prev, { ...et, id: Date.now() }]);
    setModal(null);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Event Types</div>
          <div className="page-subtitle">Create and manage your bookable event types</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-secondary" onClick={onViewPublic}>
            <Icon name="globe" size={15} /> View Public Page
          </button>
          <button className="btn btn-primary" onClick={openCreate}>
            <Icon name="plus" size={15} /> New Event Type
          </button>
        </div>
      </div>
      <div className="content">
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total Event Types</div>
            <div className="stat-value">{eventTypes.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg. Duration</div>
            <div className="stat-value">{eventTypes.length ? Math.round(eventTypes.reduce((a,e) => a + e.duration, 0) / eventTypes.length) : 0}<span style={{fontSize:"1rem", fontWeight:400, color:"var(--text2)"}}> min</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Public URL</div>
            <div style={{fontSize:"0.85rem", fontWeight:600, color:"var(--indigo)", marginTop:6, fontFamily:"monospace"}}>slotSync.co/nandini</div>
          </div>
        </div>
        {eventTypes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Icon name="calendar" /></div>
            <div className="empty-title">No event types yet</div>
            <div className="empty-sub" style={{marginBottom:20}}>Create your first event type to start accepting bookings</div>
            <button className="btn btn-primary" onClick={openCreate}><Icon name="plus" size={15} /> Create Event Type</button>
          </div>
        ) : (
          <div className="event-grid">
            {eventTypes.map(et => (
              <EventCard key={et.id} et={et} onEdit={openEdit} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
      {modal?.type === "event" && (
        <EventModal data={modal.data} onSave={handleSave} onClose={() => setModal(null)} existingSlugs={eventTypes.filter(e => !modal.data || e.id !== modal.data.id).map(e => e.slug)} />
      )}
    </>
  );
}

function EventCard({ et, onEdit, onDelete }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="event-card">
      <div className="event-card-accent" style={{ background: et.color }} />
      <div className="event-card-body">
        <div className="event-card-name">{et.name}</div>
        <div className="event-card-meta">
          <Icon name="clock" size={13} />
          {et.duration} min
        </div>
        <div className="event-card-desc">{et.description || <span style={{color:"var(--text3)"}}>No description</span>}</div>
      </div>
      <div className="event-card-footer">
        <div className="event-card-slug">/{et.slug}</div>
        <div className="event-card-actions">
          <button className="btn btn-ghost btn-sm btn-icon" title="Copy link" onClick={copy}>
            <Icon name={copied ? "check" : "copy"} size={14} />
          </button>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={() => onEdit(et)}>
            <Icon name="edit" size={14} />
          </button>
          <button className="btn btn-ghost btn-sm btn-icon" style={{color:"var(--red)"}} onClick={() => onDelete(et.id)}>
            <Icon name="trash" size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function EventModal({ data, onSave, onClose, existingSlugs }) {
  const [form, setForm] = useState({
    name: data?.name || "",
    duration: data?.duration || 30,
    slug: data?.slug || "",
    description: data?.description || "",
    color: data?.color || COLORS[0],
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const autoSlug = (name) => name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.slug.trim()) e.slug = "Slug is required";
    else if (existingSlugs.includes(form.slug)) e.slug = "Slug already in use";
    if (form.duration < 5 || form.duration > 480) e.duration = "Duration must be 5–480 min";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({ ...form, id: data?.id });
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{data ? "Edit Event Type" : "New Event Type"}</div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><Icon name="x" size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Event Name *</label>
            <input className="form-input" value={form.name} placeholder="e.g. 30 Minute Meeting"
              onChange={e => { set("name", e.target.value); set("slug", autoSlug(e.target.value)); }} />
            {errors.name && <div style={{color:"var(--red)",fontSize:"0.78rem",marginTop:4}}>{errors.name}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Duration (minutes) *</label>
            <input className="form-input" type="number" min={5} max={480} value={form.duration}
              onChange={e => set("duration", Number(e.target.value))} />
            {errors.duration && <div style={{color:"var(--red)",fontSize:"0.78rem",marginTop:4}}>{errors.duration}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">URL Slug *</label>
            <input className="form-input" value={form.slug} placeholder="event-slug"
              onChange={e => set("slug", autoSlug(e.target.value))} />
            <div className="form-hint">slotSync.co/nandini/{form.slug || "event-slug"}</div>
            {errors.slug && <div style={{color:"var(--red)",fontSize:"0.78rem",marginTop:4}}>{errors.slug}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input className="form-input" value={form.description} placeholder="Short description of this event"
              onChange={e => set("description", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Color</label>
            <div className="color-swatches">
              {COLORS.map(c => (
                <div key={c} className={`color-swatch${form.color === c ? " selected" : ""}`}
                  style={{ background: c }} onClick={() => set("color", c)} />
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{data ? "Save Changes" : "Create Event Type"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── Availability Page ────────────────────────────────────────────────────────
function AvailabilityPage({ availability, setAvailability }) {
  const [saved, setSaved] = useState(false);
  const update = (day, key, val) => setAvailability(a => ({ ...a, days: { ...a.days, [day]: { ...a.days[day], [key]: val } } }));
  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const timezones = ["Asia/Kolkata","UTC","America/New_York","America/Los_Angeles","Europe/London","Asia/Tokyo","Australia/Sydney"];

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Availability</div>
          <div className="page-subtitle">Set when you're available for bookings</div>
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          {saved ? <><Icon name="check" size={15} /> Saved!</> : "Save Changes"}
        </button>
      </div>
      <div className="content">
        <div className="card" style={{maxWidth:640}}>
          <div className="card-header">
            <div style={{fontWeight:700, fontSize:"0.95rem"}}>Weekly Schedule</div>
          </div>
          <div className="card-body">
            <div className="tz-row">
              <div>
                <div style={{fontWeight:600, fontSize:"0.9rem", marginBottom:3}}>Timezone</div>
                <div style={{fontSize:"0.8rem", color:"var(--text2)"}}>All times shown in this timezone</div>
              </div>
              <select className="form-input form-select" style={{width:"auto"}}
                value={availability.timezone} onChange={e => setAvailability(a => ({ ...a, timezone: e.target.value }))}>
                {timezones.map(tz => <option key={tz} value={tz}>{tz}</option>)}
              </select>
            </div>
            {DAYS.map(day => {
              const d = availability.days[day];
              return (
                <div className="avail-row" key={day}>
                  <div className="avail-day-label">{day}</div>
                  <label className="toggle">
                    <input type="checkbox" checked={d.enabled} onChange={e => update(day, "enabled", e.target.checked)} />
                    <span className="toggle-slider" />
                  </label>
                  {d.enabled ? (
                    <div className="avail-times">
                      <input className="form-input" type="time" value={d.start} onChange={e => update(day, "start", e.target.value)} />
                      <span className="avail-separator">to</span>
                      <input className="form-input" type="time" value={d.end} onChange={e => update(day, "end", e.target.value)} />
                    </div>
                  ) : (
                    <div style={{fontSize:"0.85rem", color:"var(--text3)", fontStyle:"italic"}}>Unavailable</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Meetings Page ────────────────────────────────────────────────────────────
function MeetingsPage({ meetings, setMeetings }) {
  const [tab, setTab] = useState("upcoming");
  const handleCancel = (id) => setMeetings(m => m.map(mt => mt.id === id ? { ...mt, status: "cancelled" } : mt));
  const filtered = meetings.filter(m => {
    if (tab === "upcoming") return m.status === "upcoming";
    if (tab === "past") return m.status === "past";
    return m.status === "cancelled";
  });

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Meetings</div>
          <div className="page-subtitle">All your scheduled and past bookings</div>
        </div>
      </div>
      <div className="content">
        <div className="meetings-tabs">
          {["upcoming","past","cancelled"].map(t => (
            <button key={t} className={`tab-btn${tab === t ? " active" : ""}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
              <span style={{marginLeft:6, fontSize:"0.75rem", background: tab===t?"var(--surface2)":"var(--border)", padding:"1px 7px", borderRadius:10, fontWeight:700}}>
                {meetings.filter(m => m.status === t).length}
              </span>
            </button>
          ))}
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Icon name="calendar" /></div>
            <div className="empty-title">No {tab} meetings</div>
            <div className="empty-sub">Meetings will appear here once booked</div>
          </div>
        ) : (
          <div className="meeting-list">
            {filtered.map(m => (
              <div className="meeting-card" key={m.id}>
                <div className="meeting-color-dot" style={{ background: m.color }} />
                <div className="meeting-info">
                  <div className="meeting-title">{m.eventTypeName}</div>
                  <div className="meeting-details">
                    <div className="meeting-detail"><Icon name="user" size={13} />{m.inviteeName}</div>
                    <div className="meeting-detail"><Icon name="mail" size={13} />{m.inviteeEmail}</div>
                    <div className="meeting-detail"><Icon name="calendar" size={13} />{formatDisplayDate(m.date)}</div>
                    <div className="meeting-detail"><Icon name="clock" size={13} />{formatTime(m.time)} · {m.duration} min</div>
                  </div>
                </div>
                <div className="meeting-actions">
                  {m.status === "upcoming" && <span className="badge badge-green">Upcoming</span>}
                  {m.status === "past" && <span className="badge" style={{background:"var(--surface2)",color:"var(--text3)"}}>Past</span>}
                  {m.status === "cancelled" && <span className="badge badge-red">Cancelled</span>}
                  {m.status === "upcoming" && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(m.id)}>Cancel</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ─── Public Page ──────────────────────────────────────────────────────────────
function PublicPage({ eventTypes, onBack, onBook }) {
  return (
    <>
      <style>{css}</style>
      <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
        <div className="public-header">
          <div className="logo-mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg></div>
          <span className="logo-text">SlotSync</span>
          <span style={{ flex: 1 }} />
          <button className="btn btn-secondary btn-sm" onClick={onBack}><Icon name="arrow" size={14} /> Back to Dashboard</button>
        </div>
        <div className="public-content">
          <div className="public-profile">
            <div className="public-avatar">NP</div>
            <div className="public-name">Nandini Pundhir</div>
            <div className="public-bio">Welcome! Choose an event to schedule a meeting with me.</div>
          </div>
          {eventTypes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Icon name="calendar" /></div>
              <div className="empty-title">No events available</div>
            </div>
          ) : (
            <div className="public-events-grid">
              {eventTypes.map(et => (
                <div key={et.id} className="public-event-card" onClick={() => onBook(et)}>
                  <div className="public-event-dot" style={{ background: et.color }} />
                  <div className="public-event-name">{et.name}</div>
                  <div className="public-event-meta"><Icon name="clock" size={13} />{et.duration} min</div>
                  {et.description && <div style={{ fontSize: "0.82rem", color: "var(--text2)", marginTop: 8 }}>{et.description}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Booking Page ─────────────────────────────────────────────────────────────
function BookingPage({ bookingState, availability, meetings, setBookingState, onConfirm, onBack, onHome }) {
  const { eventType, step, date, time, booking } = bookingState;

  if (step === "confirmed") {
    return (
      <>
        <style>{css}</style>
        <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
          <div className="public-header">
            <div className="logo-mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg></div>
            <span className="logo-text">SlotSync</span>
          </div>
          <div className="confirmation-wrap">
            <div className="confirmation-card">
              <div className="confirmation-icon">
                <Icon name="check" size={28} color="var(--green)" />
              </div>
              <div className="confirmation-title">You're scheduled!</div>
              <div className="confirmation-sub">A calendar invitation has been sent to your email address.</div>
              <div className="confirmation-details">
                <div className="confirmation-row">
                  <div className="confirmation-row-label">Event</div>
                  <div className="confirmation-row-val">{eventType.name}</div>
                </div>
                <div className="confirmation-row">
                  <div className="confirmation-row-label">Date</div>
                  <div className="confirmation-row-val">{formatDisplayDate(date)}</div>
                </div>
                <div className="confirmation-row">
                  <div className="confirmation-row-label">Time</div>
                  <div className="confirmation-row-val">{formatTime(time)} ({eventType.duration} min)</div>
                </div>
                <div className="confirmation-row">
                  <div className="confirmation-row-label">Name</div>
                  <div className="confirmation-row-val">{booking.name}</div>
                </div>
                <div className="confirmation-row">
                  <div className="confirmation-row-label">Email</div>
                  <div className="confirmation-row-val">{booking.email}</div>
                </div>
              </div>
              <button className="btn btn-primary" style={{width:"100%"}} onClick={onHome}>Back to Home</button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Compute booked times for selected date
  const bookedTimes = meetings
    .filter(m => m.date === date && m.status !== "cancelled")
    .map(m => m.time);

  // Calendar
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());

  const getDayName = (dateStr) => {
    const d = new Date(dateStr + "T00:00:00");
    return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()];
  };
  const isDayAvailable = (dateStr) => {
    const dayName = getDayName(dateStr);
    return availability.days[dayName]?.enabled;
  };

  const calDays = () => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  };

  const todayStr = formatDate(new Date());
  const selectDate = (d) => {
    const ds = `${calYear}-${String(calMonth + 1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    if (ds < todayStr) return;
    if (!isDayAvailable(ds)) return;
    setBookingState(s => ({ ...s, date: ds, time: null }));
  };

  const timeSlots = date && isDayAvailable(date)
    ? (() => {
        const dn = getDayName(date);
        const d = availability.days[dn];
        return generateTimeSlots(d.start, d.end, eventType.duration, bookedTimes);
      })()
    : [];

  const [form, setForm] = useState({ name: "", email: "" });
  const [errors, setErrors] = useState({});

  const handleConfirm = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    if (Object.keys(e).length) { setErrors(e); return; }
    onConfirm(form);
  };

  return (
    <>
      <style>{css}</style>
      <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
        <div className="public-header">
          <button className="btn btn-ghost btn-sm" onClick={onBack}><Icon name="arrow" size={14} /> Back</button>
          <span style={{ flex: 1 }} />
          <div className="logo-mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg></div>
          <span className="logo-text">SlotSync</span>
        </div>
        <div style={{ maxWidth: 860, margin: "40px auto", padding: "0 20px" }}>
          <div className="booking-layout">
            <div className="booking-left">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: eventType.color }} />
                <span style={{ fontSize: "0.8rem", color: "var(--text2)" }}>Nandini Pundhir</span>
              </div>
              <div className="booking-event-name">{eventType.name}</div>
              <div className="booking-meta"><Icon name="clock" size={14} />{eventType.duration} minutes</div>
              <div className="booking-meta"><Icon name="globe" size={14} />{availability.timezone}</div>
              {date && <div className="booking-meta"><Icon name="calendar" size={14} />{formatDisplayDate(date)}</div>}
              {time && <div className="booking-meta" style={{color:"var(--green)", fontWeight:600}}><Icon name="check" size={14} />{formatTime(time)}</div>}
              {eventType.description && (
                <>
                  <div className="booking-divider" />
                  <div style={{ fontSize: "0.85rem", color: "var(--text2)", lineHeight: 1.6 }}>{eventType.description}</div>
                </>
              )}
            </div>
            <div className="booking-right">
              {/* Calendar */}
              <div className="cal-header">
                <div className="cal-month">{MONTHS[calMonth]} {calYear}</div>
                <div className="cal-nav">
                  <button className="btn btn-ghost btn-icon" onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y-1); } else setCalMonth(m => m-1); }}>
                    <Icon name="chevLeft" size={15} />
                  </button>
                  <button className="btn btn-ghost btn-icon" onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y+1); } else setCalMonth(m => m+1); }}>
                    <Icon name="chevRight" size={15} />
                  </button>
                </div>
              </div>
              <div className="cal-grid">
                {WEEKDAYS.map(wd => <div key={wd} className="cal-day-header">{wd}</div>)}
                {calDays().map((d, i) => {
                  if (!d) return <div key={i} className="cal-day empty" />;
                  const ds = `${calYear}-${String(calMonth+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
                  const isPast = ds < todayStr;
                  const avail = isDayAvailable(ds);
                  const isSelected = ds === date;
                  const isToday = ds === todayStr;
                  return (
                    <button key={i}
                      className={`cal-day${isPast || !avail ? " disabled" : " available"}${isSelected ? " selected" : ""}${isToday ? " today" : ""}`}
                      onClick={() => !isPast && avail && selectDate(d)}
                    >{d}</button>
                  );
                })}
              </div>

              {/* Time slots */}
              {date && (
                <>
                  <div style={{ height: 24 }} />
                  {timeSlots.length === 0 ? (
                    <div style={{ color: "var(--text2)", fontSize: "0.875rem" }}>No available slots for this day.</div>
                  ) : (
                    <>
                      <div className="time-slots-header">{formatDisplayDate(date)}</div>
                      <div className="time-slots">
                        {timeSlots.map(s => (
                          <div key={s.time}
                            className={`time-slot${time === s.time ? " selected" : ""}${s.booked ? " booked" : ""}`}
                            onClick={() => !s.booked && setBookingState(b => ({ ...b, time: s.time }))}>
                            {formatTime(s.time)}
                            {s.booked && <div style={{ fontSize: "0.7rem", color: "var(--text3)" }}>Booked</div>}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}

              {/* Booking form */}
              {date && time && (
                <>
                  <div style={{ height: 24, borderTop: "1px solid var(--border)", marginTop: 20 }} />
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 18 }}>Your Details</div>
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input className="form-input" value={form.name} placeholder="Your name"
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                      {errors.name && <div style={{color:"var(--red)",fontSize:"0.78rem",marginTop:4}}>{errors.name}</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address *</label>
                      <input className="form-input" type="email" value={form.email} placeholder="you@example.com"
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                      {errors.email && <div style={{color:"var(--red)",fontSize:"0.78rem",marginTop:4}}>{errors.email}</div>}
                    </div>
                    <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px" }} onClick={handleConfirm}>
                      Confirm Booking
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
