#!/bin/bash
check_port() {
    local port=$1
    local service_name=$2
    local restart_cmd=$3
    http_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:$port 2>/dev/null)
    if [ $? -ne 0 ]; then
        echo "$service_name (port $port): DOWN (connection failed)"
        if [ -n "$restart_cmd" ]; then
            echo "Attempting to restart $service_name..."
            eval $restart_cmd
            echo "Restart command issued."
        fi
    else
        echo "$service_name (port $port): HTTP $http_code"
    fi
}

check_port 3000 "Frontend" "(cd /home/aplake/.openclaw/workspace/doc-demo/frontend && npm run dev &)"
check_port 3001 "Service on port 3001" ""
check_port 8002 "Service on port 8002" ""