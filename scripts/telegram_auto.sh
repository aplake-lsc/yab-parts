#!/usr/bin/env bash
TOKEN="808607454:AAF5juSKDrTDgT817yxgI8MrgWlAsgb62N8"
CHAT_ID="1263604336"
OFFSET_FILE="/home/aplake/.openclaw/workspace/telegram_offset.txt"
if [ -f "$OFFSET_FILE" ]; then
  OFFSET=$(cat "$OFFSET_FILE")
else
  OFFSET=0
fi
# Fetch new updates
RESP=$(curl -s "https://api.telegram.org/bot$TOKEN/getUpdates?offset=$OFFSET&timeout=5")
# Parse messages
MESSAGE_IDS=$(echo "$RESP" | jq -r '.result[]?.message.message_id')
CHAT_IDS=$(echo "$RESP" | jq -r '.result[]?.message.chat.id')
TEXTS=$(echo "$RESP" | jq -r '.result[]?.message.text')
# Iterate
i=0
for MID in $MESSAGE_IDS; do
  CID=$(echo "$CHAT_IDS" | sed -n "$((i+1))p")
  TXT=$(echo "$TEXTS" | sed -n "$((i+1))p")
  # Send acknowledgment
  curl -s "https://api.telegram.org/bot$TOKEN/sendMessage" -d "chat_id=$CID&text=✅%20Got%20it%21"
  # Here you could add logic to act on $TXT
  i=$((i+1))
  OFFSET=$((MID+1))
  echo "$OFFSET" > "$OFFSET_FILE"
done
