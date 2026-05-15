$baseDir = "c:\Users\satya\Desktop\Combined_fintech"

Write-Host "Starting FinTech Master Platform..." -ForegroundColor Cyan

# Start Day 1
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $baseDir\Day1project; python -m uvicorn backend.main:app --port 8001"
Write-Host "Started Day 1 Module on port 8001" -ForegroundColor Green

# Start Day 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $baseDir\Day2project; python -m uvicorn backend.main:app --port 8002"
Write-Host "Started Day 2 Module on port 8002" -ForegroundColor Green

# Start Day 3
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $baseDir\Day3project; python -m uvicorn backend.main:app --port 8003"
Write-Host "Started Day 3 Module on port 8003" -ForegroundColor Green

# Start Day 4
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $baseDir\Day4project; python -m uvicorn backend.main:app --port 8004"
Write-Host "Started Day 4 Module on port 8004" -ForegroundColor Green

# Start Day 5
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $baseDir\Day5project; python -m uvicorn backend.main:app --port 8005"
Write-Host "Started Day 5 Module on port 8005" -ForegroundColor Green

# Start Master Dashboard
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $baseDir\MasterDashboard; python -m uvicorn master_backend:app --port 8000"
Write-Host "Started Master Dashboard on port 8000" -ForegroundColor Cyan

Write-Host "All systems nominal. Open http://localhost:8000 to access the platform." -ForegroundColor Yellow
