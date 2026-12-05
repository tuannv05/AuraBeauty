# Aura Beauty Mall — End-to-End Verification Script (Windows PowerShell)
# Usage: powershell -ExecutionPolicy Bypass -File infra/scripts/verify-all.ps1

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
Set-Location $RepoRoot

$freeRamGb = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 2)
Write-Host "=== Aura Beauty Mall Full Verification ===" -ForegroundColor Cyan
Write-Host "Free RAM: $freeRamGb GB"

if (-not (Test-Path "infra\docker-compose.yml")) {
    throw "Missing infra/docker-compose.yml"
}
if (-not (Test-Path "README.md") -or -not (Test-Path "BACKEND_GUIDE.md")) {
    throw "Missing root documentation (README.md / BACKEND_GUIDE.md)"
}

Write-Host "`n[1/3] Running Backend Maven Test Suite (11 modules)..." -ForegroundColor Yellow
$env:MAVEN_OPTS = "-Xmx1g"
mvn -T 1 test
if ($LASTEXITCODE -ne 0) { throw "Maven tests failed" }

Write-Host "`n[2/4] Running Frontend Automated Integrity Audit..." -ForegroundColor Yellow
npm --prefix frontend run verify
if ($LASTEXITCODE -ne 0) { throw "Frontend verify failed" }

Write-Host "`n[3/5] Running 20-Scenario AI Pharmacist Conversational Benchmark..." -ForegroundColor Yellow
npm --prefix frontend run verify:ai
if ($LASTEXITCODE -ne 0) { throw "AI Pharmacist benchmark failed" }

Write-Host "`n[4/5] Running AI VTO Studio & VISIA Skin Scanner Benchmark..." -ForegroundColor Yellow
npm --prefix frontend run verify:vto
if ($LASTEXITCODE -ne 0) { throw "AI VTO benchmark failed" }

Write-Host "`n[5/5] Running Frontend Vite Production Build..." -ForegroundColor Yellow
$env:NODE_OPTIONS = "--max-old-space-size=1024"
npm --prefix frontend run build
if ($LASTEXITCODE -ne 0) { throw "Frontend build failed" }

Write-Host "`nALL VERIFICATION GATES PASSED (Backend + Frontend Audit + Vite Build)." -ForegroundColor Green
