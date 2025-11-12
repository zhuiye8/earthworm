$ports = @(3000, 3001, 3010, 5433, 6381)
foreach ($port in $ports) {
  if (-not (Get-NetFirewallRule -DisplayName "Earthworm Port $port" -ErrorAction SilentlyContinue)) {
    New-NetFirewallRule -DisplayName "Earthworm Port $port" -Direction Inbound -LocalPort $port -Protocol TCP -Action Allow | Out-Null
    Write-Host "Opened port $port"
  }
}
