$ErrorActionPreference = 'Stop'

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  throw 'Docker is not installed or not on PATH.'
}

$backendDir = Resolve-Path (Join-Path $PSScriptRoot '..\backend')
$gradleWrapper = Join-Path $backendDir 'gradlew.bat'

if (-not (Test-Path $gradleWrapper)) {
  throw "Gradle wrapper not found at $gradleWrapper"
}

Push-Location $backendDir
try {
  & $gradleWrapper --no-daemon :custom:docker:jibDockerBuild
} finally {
  Pop-Location
}
