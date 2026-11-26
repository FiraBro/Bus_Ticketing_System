#!/bin/bash
exec /usr/lib/postgresql/16/bin/postgres -D /home/firagos/Desktop/Bus/Bus_Ticketing_System/.pgdata -p 54329 -c listen_addresses='127.0.0.1' -k /home/firagos/Desktop/Bus/Bus_Ticketing_System/.pgdata
