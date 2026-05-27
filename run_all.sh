#!/bin/bash

echo "============================================="
echo "🧹 Cleaning up existing ports on macOS/Linux..."
echo "============================================="

for port in 8761 8080 8081 8082 4200; do
  pid=$(lsof -t -i:$port)
  if [ ! -z "$pid" ]; then
    echo "Port $port in use. Killing PID $pid..."
    kill -9 $pid 2>/dev/null
  fi
done

echo ""
echo "🚀 Starting Eureka Server (Port 8761)..."
cd hotel-management-system-modified/hotel-eureka-server
nohup mvn spring-boot:run > eureka.log 2>&1 &
cd ../..

echo "Waiting 8 seconds for Eureka Server to boot..."
sleep 8

echo "🚀 Starting User Management Service (Port 8080)..."
cd hotel-management-system-modified/user-management-service
nohup mvn spring-boot:run > user_service.log 2>&1 &
cd ../..

echo "🚀 Starting Room Service (Port 8081)..."
cd hotel-management-system-modified/room-service
nohup mvn spring-boot:run > room_service.log 2>&1 &
cd ../..

echo "🚀 Starting Complaint Management Service (Port 8082)..."
cd hotel-management-system-modified/complaint-management-service
nohup mvn spring-boot:run > complaint_service.log 2>&1 &
cd ../..

echo "🚀 Starting Angular Frontend (Port 4200)..."
cd hotel-ng21
if [ ! -d "node_modules" ]; then
  echo "📦 node_modules not found. Installing frontend dependencies..."
  npm install --legacy-peer-deps
fi
nohup npm run start > frontend.log 2>&1 &
cd ..

echo "============================================="
echo "✅ All services successfully launched in background!"
echo "- Service Registry Dashboard: http://localhost:8761"
echo "- Angular Frontend Website:   http://localhost:4200"
echo "---------------------------------------------"
echo "Check the log files in service folders to monitor boot-up progress:"
echo "- hotel-eureka-server/eureka.log"
echo "- user-management-service/user_service.log"
echo "- room-service/room_service.log"
echo "- complaint-management-service/complaint_service.log"
echo "- hotel-ng21/frontend.log"
echo "============================================="
