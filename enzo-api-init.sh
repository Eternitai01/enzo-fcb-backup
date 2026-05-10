#!/bin/sh
# Enzo API server init script - runs inside Docker container
# Add to container startup via docker-compose or entrypoint override
set -e
WORKSPACE=/home/node/.openclaw/workspace/enzo-fcb
LOG=/tmp/enzo-api.log
PIDFILE=/tmp/enzo-api.pid

start() {
    echo "Starting Enzo API..."
    cd "$WORKSPACE"
    APISPORTS_KEY=ce57667bb256e5805ec19da01f072e37 nohup node FUNCTIONS.js --server >> "$LOG" 2>&1 &
    echo $! > "$PIDFILE"
    echo "Enzo API started (PID: $(cat $PIDFILE))"
}

stop() {
    if [ -f "$PIDFILE" ]; then
        kill $(cat "$PIDFILE") 2>/dev/null || true
        rm -f "$PIDFILE"
        echo "Enzo API stopped"
    fi
}

case "${1:-start}" in
    start) start ;;
    stop) stop ;;
    restart) stop; sleep 1; start ;;
    *) echo "Usage: $0 {start|stop|restart}"; exit 1 ;;
esac
