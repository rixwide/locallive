# Spike S1 launcher: starts LiveKit (dev keys) and the throw-away spike server.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File spikes\s1\start.ps1
$ErrorActionPreference = 'Stop'

$root = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$livekit = Join-Path $root '.tools\livekit\livekit-server.exe'
if (-not (Test-Path $livekit)) {
  throw "LiveKit server not found at $livekit. Download the Windows build first (see README)."
}

# First non-loopback IPv4 address, i.e. the address phones on the Wi-Fi will use.
$ip = (Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -notmatch '^(127\.|169\.254\.)' } |
  Sort-Object InterfaceMetric |
  Select-Object -First 1).IPAddress
if (-not $ip) { throw 'No LAN IPv4 address found. Connect to Wi-Fi or Ethernet first.' }

# Build the browser bundles if they are missing or stale.
if (-not (Test-Path (Join-Path $PSScriptRoot 'public\host.js'))) {
  Push-Location $PSScriptRoot
  try { npm run build } finally { Pop-Location }
}

Write-Host "Host LAN address: $ip"
Write-Host 'Starting LiveKit (dev keys: devkey/secret)...'
Start-Process -FilePath $livekit `
  -ArgumentList '--dev', '--bind', '0.0.0.0', '--node-ip', $ip `
  -WorkingDirectory $PSScriptRoot
Start-Sleep -Seconds 2

Write-Host 'Starting spike web server on port 3000...'
Start-Process -FilePath 'node' -ArgumentList 'server.mjs' -WorkingDirectory $PSScriptRoot
Start-Sleep -Seconds 1

Start-Process "http://localhost:3000/host.html"

Write-Host ''
Write-Host "Host page:   http://localhost:3000/host.html"
Write-Host "Viewer page: http://${ip}:3000/viewer.html"
Write-Host ''
Write-Host 'Close the LiveKit and Node windows to stop. Development keys only; never ship.'
