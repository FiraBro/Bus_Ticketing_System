#!/bin/bash
export PATH="/home/firagos/Desktop/Bus/Bus_Ticketing_System/.bin/bin:$PATH"
cd /home/firagos/Desktop/Bus/Bus_Ticketing_System/apps/web
exec node /home/firagos/Desktop/Bus/Bus_Ticketing_System/node_modules/.bin/vite --host 0.0.0.0 --port 5174
