param(
    [Parameter(Mandatory)][string]$InputApk,
    [Parameter(Mandatory)][string]$OutputApk,
    [Parameter(Mandatory)][string]$BuildTools,
    [Parameter(Mandatory)][string]$Keystore,
    [string]$KeyAlias = "wetube"
)

$ErrorActionPreference = 'Stop'
if (-not $env:WETUBE_STORE_PASSWORD) { throw 'Set WETUBE_STORE_PASSWORD for this process.' }
$InputApk = (Resolve-Path -LiteralPath $InputApk).Path
$Keystore = (Resolve-Path -LiteralPath $Keystore).Path
$BuildTools = (Resolve-Path -LiteralPath $BuildTools).Path
$OutputApk = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputApk)
if ($InputApk -eq $OutputApk) { throw 'Use a distinct output APK path.' }
$aligned = [System.IO.Path]::GetTempFileName()

try {
    & "$BuildTools/zipalign.exe" -f -P 16 4 $InputApk $aligned
    if ($LASTEXITCODE) { throw 'APK alignment failed.' }
    & "$BuildTools/apksigner.bat" sign --ks $Keystore --ks-key-alias $KeyAlias `
        --ks-pass env:WETUBE_STORE_PASSWORD --out $OutputApk $aligned
    if ($LASTEXITCODE) { throw 'APK signing failed.' }
    & "$BuildTools/apksigner.bat" verify --verbose --print-certs $OutputApk
    if ($LASTEXITCODE) { throw 'APK signature verification failed.' }
    & "$BuildTools/zipalign.exe" -c -P 16 4 $OutputApk
    if ($LASTEXITCODE) { throw 'Signed APK alignment verification failed.' }
    $badging = & "$BuildTools/aapt.exe" dump badging $OutputApk
    if ($LASTEXITCODE) { throw 'Could not inspect signed APK metadata.' }
    if (-not ($badging -match "^native-code:\s+'arm64-v8a'\s*$")) { throw 'Expected an ARM64-only APK.' }
    $badging | Select-String "^package:|^application-label:|^native-code:"
    Get-FileHash -LiteralPath $OutputApk -Algorithm SHA256
} finally {
    Remove-Item -LiteralPath $aligned -Force
}
