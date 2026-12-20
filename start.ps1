param(
  [switch]$NoFunnel,
  [switch]$ShowQR
)

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$ConfigPath = Join-Path $Root "config.json"
$LogDir = Join-Path $Root "logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

if (-not (Test-Path $ConfigPath)) {
  & node (Join-Path $Root "setup.js")
}
$config = Get-Content $ConfigPath -Raw -Encoding UTF8 | ConvertFrom-Json
$port = [int]$config.port

$listen = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if (-not $listen) {
  $node = (Get-Command node).Source
  Start-Process -FilePath $node -ArgumentList "agent.js" -WorkingDirectory $Root `
    -RedirectStandardOutput (Join-Path $LogDir "agent.log") `
    -RedirectStandardError (Join-Path $LogDir "agent.err.log") `
    -WindowStyle Hidden | Out-Null
  Start-Sleep -Seconds 2
  Write-Host "Agent started on 127.0.0.1:$port"
} else {
  Write-Host "Agent already listening on 127.0.0.1:$port"
}

if ($NoFunnel) {
  $base = "http://127.0.0.1:$port"
  & node (Join-Path $Root "pair.js") $base
  exit 0
}

$ts = "C:\Program Files\Tailscale\tailscale.exe"
if (-not (Test-Path $ts)) {
  Write-Host "Tailscale not found at $ts. Install Tailscale first or use -NoFunnel." -ForegroundColor Yellow
  exit 1
}

$statusJson = & $ts status --json 2>$null | ConvertFrom-Json
$dnsName = $statusJson.Self.DNSName.TrimEnd(".")
if (-not $dnsName) { throw "Cannot determine Tailscale DNS name. Is Tailscale logged in?" }
$base = "https://$dnsName"

$funnel = & $ts funnel status 2>&1 | Out-String
if ($funnel -notmatch "127\.0\.0\.1:$port") {
  Write-Host "Enabling Tailscale Funnel for 127.0.0.1:$port ..."
  & $ts funnel --bg --yes $port
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Funnel enable command failed. If it asks you to enable Funnel in a browser, open the printed URL once, then re-run this script." -ForegroundColor Yellow
    exit 1
  }
}

& node (Join-Path $Root "pair.js") $base
$qr = Join-Path $Root "pairing\pairing-qr.png"
if ($ShowQR -and (Test-Path $qr)) {
  Start-Process $qr
}
Write-Host ""
Write-Host "Open on iPhone Safari, then Share -> Add to Home Screen:" -ForegroundColor Green
Get-Content (Join-Path $Root "pairing\pairing-url.txt") -Encoding UTF8
