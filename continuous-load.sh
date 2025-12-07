#!/bin/bash
# CONTINUOUS EXTREME LOAD TEST - Stops only when killed

echo "🔥🔥🔥 LAUNCHING CONTINUOUS INFINITE LOAD 🔥🔥🔥"
echo "This will hammer your server non-stop!"
echo ""
echo "To stop: Run 'sudo pkill -f continuous-load.sh'"
echo ""

# Function to launch load
launch_load() {
    while true; do
        # 10 parallel Apache Bench instances
        for i in {1..10}; do
            ab -n 1000000 -c 5000 -t 999999 http://localhost:3000/ > /dev/null 2>&1 &
        done
        
        # 2000 curl bombs
        for i in {1..2000}; do
            curl -s http://localhost:3000/ > /dev/null &
            curl -s http://localhost:3000/api/videos > /dev/null &
        done
        
        sleep 1
    done
}

# Launch in background
launch_load &

echo "💣 LOAD LAUNCHED! Hammering with:"
echo "   - 10 Apache Bench × 5000 concurrent = 50,000 connections"
echo "   - 2000 curl requests every second"
echo "   - INFINITE duration"
echo ""
echo "Monitor with: sudo docker stats"
echo "Stop with: sudo pkill -f continuous-load.sh"
