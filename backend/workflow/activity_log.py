"""
activity_log.py
----------------
Tiny helper used by every agent node to append a timestamped entry to
ResearchState["activity_logs"] (Feature 1: Agent Activity Timeline).

Each log entry has the shape:
    {
        "timestamp": "10:42:01",   # HH:MM:SS, local time
        "message":   "Generated 7 Research Subtopics",
        "level":     "success" | "progress" | "warning" | "info",
    }

Levels:
    progress — an agent has started working.
    success  — an agent (or a step within one) finished successfully.
    warning  — a recoverable issue occurred (e.g. a single search failed).
    info     — anything else worth recording.
"""

from datetime import datetime


def log_event(state: dict, message: str, level: str = "info") -> list[dict]:
    """
    Append a new timestamped activity entry to the current state's log list
    and return the new list (does not mutate the original).

    Args:
        state:   The current ResearchState (or any dict with "activity_logs").
        message: Human-readable description of what happened.
        level:   One of "progress", "success", "warning", "info".

    Returns:
        The updated activity_logs list, ready to be placed back into state.
    """
    logs = list(state.get("activity_logs", []))
    logs.append(
        {
            "timestamp": datetime.now().strftime("%H:%M:%S"),
            "message": message,
            "level": level,
        }
    )
    return logs
