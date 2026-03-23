#!/bin/bash
# Update agent status JSON for dashboard

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
API_FILE="$SCRIPT_DIR/public/api/subagents.json"

# Get session info
SESSION_INFO=$(curl -s "http://localhost:8080/sessions" 2>/dev/null || echo '{"sessions":[]}')

# Get subagent info
SUBAGENT_INFO=$(curl -s "http://localhost:8080/subagents" 2>/dev/null || echo '{"subagents":[]}')

# Combine and write
echo "{\"updated\": \"$(date -Iseconds)\", \"sessions\": $SESSION_INFO, \"subagents\": $SUBAGENT_INFO}" > "$API_FILE"
