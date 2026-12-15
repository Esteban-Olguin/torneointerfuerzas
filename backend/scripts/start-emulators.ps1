$portableJdkRoot = Join-Path $PSScriptRoot '..\.tools\jdk21'
$javaExecutable = Get-ChildItem -LiteralPath $portableJdkRoot -Filter 'java.exe' -File -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1

if (-not $javaExecutable) {
    Write-Error 'No se encontró Java 21 en backend\.tools\jdk21. Se necesita JDK 21 para Firebase Emulator Suite.'
    exit 1
}

$env:JAVA_HOME = Split-Path (Split-Path $javaExecutable.FullName -Parent) -Parent
$env:Path = "$(Join-Path $env:JAVA_HOME 'bin');$env:Path"
$env:NO_UPDATE_NOTIFIER = '1'
$env:XDG_CONFIG_HOME = Join-Path $PSScriptRoot '..\.tools\firebase-config'
$env:FIREBASE_EMULATORS_PATH = Join-Path $PSScriptRoot '..\.tools\firebase-emulators'
New-Item -ItemType Directory -Force -Path $env:XDG_CONFIG_HOME | Out-Null
New-Item -ItemType Directory -Force -Path $env:FIREBASE_EMULATORS_PATH | Out-Null

& firebase emulators:start --only firestore --project demo-copa-chots --config (Join-Path $PSScriptRoot '..\firebase.json')
exit $LASTEXITCODE
