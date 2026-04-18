$ErrorActionPreference = 'Stop'

$buildScript = Join-Path $PSScriptRoot 'build-backend-image.ps1'

if (-not (Test-Path $buildScript)) {
  throw "Backend build helper not found at $buildScript"
}

& $buildScript

Push-Location $PSScriptRoot
try {
  docker compose up --build @args
} finally {
  Pop-Location
}
