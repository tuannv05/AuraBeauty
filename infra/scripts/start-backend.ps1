# Aura Beauty Mall — Microservices Startup Script (Windows PowerShell)
# Usage: powershell -ExecutionPolicy Bypass -File infra/scripts/start-backend.ps1

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
Set-Location $RepoRoot

$freeRamGb = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 2)
Write-Host "=== Aura Beauty Mall Microservices Launcher ===" -ForegroundColor Cyan
Write-Host "Workspace : $RepoRoot"
Write-Host "Free RAM  : $freeRamGb GB"

if ($freeRamGb -lt 3.0) {
    Write-Warning "RAM trong hien tai ($freeRamGb GB) nho hon muc khuyen nghi 3.0 GB khi chay dong thoi 7 Quarkus services."
}

Write-Host "`n[1/2] Kiem tra ha tang Docker (Postgres 5432, MongoDB 27017, Kafka 9092)..." -ForegroundColor Yellow
$ports = @(5432, 27017, 9092)
$missingPorts = @()
foreach ($p in $ports) {
    $listening = netstat -ano | Select-String ":$p\s+.*LISTENING"
    if (-not $listening) {
        $missingPorts += $p
    }
}
if ($missingPorts.Count -gt 0) {
    Write-Host "Cac cong ha tang chua mo ($($missingPorts -join ', ')). Hay chay lenh sau truoc:" -ForegroundColor Red
    Write-Host "  docker compose -f infra/docker-compose.yml up -d" -ForegroundColor White
    exit 1
}

$services = @(
    @{ Name = "account-service";    Port = 8081 },
    @{ Name = "catalog-service";    Port = 8082 },
    @{ Name = "inventory-service";  Port = 8083 },
    @{ Name = "order-service";      Port = 8084 },
    @{ Name = "payment-service";    Port = 8085 },
    @{ Name = "ai-advisor-service"; Port = 8086 },
    @{ Name = "api-gateway";        Port = 8080 }
)

Write-Host "`n[2/2] Khoi dong 7 Quarkus Microservices o che do quarkus:dev..." -ForegroundColor Green
foreach ($svc in $services) {
    $title = "Aura-$($svc.Name)-$($svc.Port)"
    $cmd = "`$Host.UI.RawUI.WindowTitle = '$title'; `$env:MAVEN_OPTS='-Xmx512m'; mvn -pl BE-Microservices/$($svc.Name) quarkus:dev"
    Write-Host "  -> Starting $($svc.Name) on port $($svc.Port)..."
    Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd -WorkingDirectory $RepoRoot
    Start-Sleep -Milliseconds 700
}

Write-Host "`nDa mo 7 cua so PowerShell cho 7 Microservices!" -ForegroundColor Green
Write-Host "  - API Gateway : http://localhost:8080/health"
Write-Host "  - Kafka UI    : http://localhost:8090"
Write-Host "  - Frontend    : npm --prefix frontend run dev  (http://localhost:3000)"
