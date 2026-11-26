#!/bin/bash
export PATH="/home/firagos/Desktop/Bus/Bus_Ticketing_System/.bin/bin:$PATH"
export PORT=4000
export PGHOST="/home/firagos/Desktop/Bus/Bus_Ticketing_System/.pgdata"
export PGPORT=54329
export PGDATABASE="bus_ticketing"
export PGUSER="postgres"
export PGPASSWORD=""
cd /home/firagos/Desktop/Bus/Bus_Ticketing_System/apps/api
exec node src/server.js
