@echo off
setlocal enabledelayedexpansion

echo =============================================
echo 🧹 Cleaning up existing ports on Windows...
echo =============================================

:: Find and kill processes on microservice ports
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8761" ^| findstr "LISTENING"') do (
    echo Port 8761 in use. Killing PID %%a...
    taskkill /F /PID %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8080" ^| findstr "LISTENING"') do (
    echo Port 8080 in use. Killing PID %%a...
    taskkill /F /PID %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8081" ^| findstr "LISTENING"') do (
    echo Port 8081 in use. Killing PID %%a...
    taskkill /F /PID %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8082" ^| findstr "LISTENING"') do (
    echo Port 8082 in use. Killing PID %%a...
    taskkill /F /PID %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":4200" ^| findstr "LISTENING"') do (
    echo Port 4200 in use. Killing PID %%a...
    taskkill /F /PID %%a 2>nul
)

echo.
echo 🚀 Starting Eureka Server (Port 8761)...
start "Eureka Server" /B cmd /c "cd hotel-management-system-modified\hotel-eureka-server && mvn spring-boot:run > eureka.log 2>&1"

echo Waiting 8 seconds for Eureka Server to boot...
timeout /t 8 /nobreak >nul

echo 🚀 Starting User Management Service (Port 8080)...
start "User Service" /B cmd /c "cd hotel-management-system-modified\user-management-service && mvn spring-boot:run > user_service.log 2>&1"

echo 🚀 Starting Room Service (Port 8081)...
start "Room Service" /B cmd /c "cd hotel-management-system-modified\room-service && mvn spring-boot:run > room_service.log 2>&1"

echo 🚀 Starting Complaint Management Service (Port 8082)...
start "Complaint Service" /B cmd /c "cd hotel-management-system-modified\complaint-management-service && mvn spring-boot:run > complaint_service.log 2>&1"

echo 🚀 Starting Angular Frontend (Port 4200)...
start "Angular Frontend" /B cmd /c "cd hotel-ng21 && npm run start > frontend.log 2>&1"

echo =============================================
echo ✅ All services successfully launched!
echo - Service Registry Dashboard: http://localhost:8761
echo - Angular Frontend Website:   http://localhost:4200
echo ---------------------------------------------
echo Close this command window to stop all services,
echo or run:
echo   taskkill /F /IM java.exe
echo   taskkill /F /IM node.exe
echo to clean up background processes manually.
echo =============================================

pause
