#!/bin/bash
set -e

echo "1. Stop notification-service"
docker compose stop notification-service
echo "2. Publish 3 orders while it is down"
node tests/send-test.js
node tests/send-test.js
node tests/send-test.js
sleep 1 

echo "3. Queue depth while down (expect 3)"
docker exec rabbitmq rabbitmqctl list_queues name messages

echo "4. restart notification-service"
docker compose start notification-service
sleep 3

echo "5. Queue depth after restart (expect 0)"
docker exec rabbitmq rabbitmqctl list_queues name messages

echo "6. TEST RESULT"
DEPTH=$(docker exec rabbitmq rabbitmqctl list_queues name messages | awk '$1=="notifications"{print $2}')
if [ "$DEPTH" -eq 0 ]; 
	then echo "PASS"; 
	else echo "FAIL: notifications depth is $DEPTH"; 
	exit 1; 
fi
