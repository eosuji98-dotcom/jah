#!/usr/bin/env python3
"""
Calendar sync script for Jah Dashboard.
Reads events from voice-line calendar_tools and pushes them to the dashboard API.

USAGE:
    python3 scripts/sync-calendar.py --url https://YOUR-APP.vercel.app

CRON SETUP (run daily at 6am):
    Open crontab: crontab -e
    Add line:
    0 6 * * * cd /path/to/your/voice-line && /usr/bin/python3 /Users/enyinnayaosuji/jah-dashboard/scripts/sync-calendar.py --url https://YOUR-APP.vercel.app >> /tmp/jah-cal-sync.log 2>&1

ENVIRONMENT:
    Set CALENDAR_SYNC_SECRET env var if you changed it from the default 'jah-sync'.
    Set JAH_DASHBOARD_URL env var as an alternative to --url argument.
"""

import sys
import os
import json
import argparse
import urllib.request
import urllib.error
from datetime import datetime, timedelta

# Try to import calendar_tools from voice-line
VOICE_LINE_PATH = os.path.expanduser("~/voice-line")
sys.path.insert(0, VOICE_LINE_PATH)

def get_events_from_calendar(days: int = 14):
    """Get events from the next N days using voice-line calendar_tools."""
    try:
        from calendar_tools import get_calendar_events
        today = datetime.now().date()
        end = today + timedelta(days=days)
        events = get_calendar_events(str(today), str(end))
        return events
    except ImportError:
        print("WARNING: Could not import calendar_tools from ~/voice-line. Using mock data.")
        return get_mock_events()
    except Exception as e:
        print(f"WARNING: Failed to get calendar events: {e}")
        return []

def get_mock_events():
    """Return mock events for testing when calendar_tools is not available."""
    today = datetime.now().date()
    return [
        {
            "id": f"mock-{today}-1",
            "date": str(today),
            "title": "Test Event",
            "start_time": "09:00",
            "end_time": "10:00",
            "calendar": "Personal",
        }
    ]

def normalize_event(ev: dict) -> dict:
    """Normalize event dict to match the API schema."""
    # Handle various formats from calendar_tools
    return {
        "externalId": str(ev.get("id") or ev.get("external_id") or ev.get("uid") or ""),
        "date": str(ev.get("date") or ev.get("start_date") or ""),
        "title": str(ev.get("title") or ev.get("summary") or ev.get("name") or ""),
        "startTime": str(ev.get("start_time") or ev.get("startTime") or ev.get("start") or ""),
        "endTime": str(ev.get("end_time") or ev.get("endTime") or ev.get("end") or ""),
        "calendarName": str(ev.get("calendar") or ev.get("calendar_name") or ev.get("calendarName") or ""),
    }

def sync_to_dashboard(events: list, url: str, secret: str = "jah-sync"):
    """POST events to the dashboard calendar-sync endpoint."""
    endpoint = f"{url.rstrip('/')}/api/calendar-sync"
    payload = json.dumps({"events": events}).encode("utf-8")

    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {secret}",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read().decode("utf-8")
            result = json.loads(body)
            print(f"Synced {result.get('synced', 0)} events to {endpoint}")
            return result
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        print(f"ERROR {e.code}: {body}")
        sys.exit(1)
    except Exception as e:
        print(f"ERROR: {e}")
        sys.exit(1)

def main():
    parser = argparse.ArgumentParser(description="Sync calendar events to Jah Dashboard")
    parser.add_argument("--url", default=os.environ.get("JAH_DASHBOARD_URL", "http://localhost:3000"),
                        help="Dashboard URL (default: http://localhost:3000)")
    parser.add_argument("--days", type=int, default=14, help="Number of days ahead to sync (default: 14)")
    parser.add_argument("--secret", default=os.environ.get("CALENDAR_SYNC_SECRET", "jah-sync"),
                        help="Bearer token secret")
    args = parser.parse_args()

    print(f"Fetching calendar events for next {args.days} days...")
    raw_events = get_events_from_calendar(args.days)

    if not raw_events:
        print("No events to sync.")
        return

    events = [normalize_event(ev) for ev in raw_events]
    events = [ev for ev in events if ev["externalId"] and ev["date"]]

    print(f"Found {len(events)} events. Syncing to {args.url}...")
    sync_to_dashboard(events, args.url, args.secret)

if __name__ == "__main__":
    main()
