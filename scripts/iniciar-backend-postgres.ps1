# ==============================================================================
# PROPIEDAD INTELECTUAL Y SELLO DE AUTORÍA - TODOS LOS DERECHOS RESERVADOS (c) 2026
# Proyecto: Sistema de Comercio Electrónico Internacional (AndesGlobal Trade)
# Institución: Universidad Mayor de San Andrés (UMSA) - FCPN - INF-241 Paralelo B
# Autores titulares (Grupo 12):
#   * BUSTILLOS CHOQUE MIGUEL ANGEL (CI: 13760600)
#   * MACHICADO MERIDA SANTOS NOE (CI: 9901280)
#   * MAMANI TARQUI ROLY RIBALDO (CI: 9935783)
#   * PINTO MAMANI TANIA (CI: 12543265)
# Prohibida su venta, copia, redistribución o uso sin consentimiento escrito.
# Llave de Autoría: AGT-G12-2026-BDAD51921460B6F0
# SHA-256 Maestro: BDAD51921460B6F0CB308DC519834394447B885632A83299EF73624C584B1A94
# Repositorio original: https://github.com/MigXploit/sistema-ecommerce-internacional
# ==============================================================================

# =============================================================================
# Iniciar Backend Spring Boot conectado a PostgreSQL 18 (db_ecommerce_internacional)
# =============================================================================
param(
    [string]$DbPassword = $env:DB_PASSWORD,
    [string]$DbUser = "postgres",
    [int]$DbPort = 5432,
    [switch]$ResetDb
)

$ErrorActionPreference = "Stop"
$rootDir = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

if ([string]::IsNullOrWhiteSpace($DbPassword)) {
    $sec = Read-Host "Ingrese la contraseña de PostgreSQL para '$DbUser' (presione Enter si es 'postgres')" -AsSecureString
    $BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
    $ingresada = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
    $DbPassword = if ([string]::IsNullOrWhiteSpace($ingresada)) { "postgres" } else { $ingresada }
}

if ($ResetDb) {
    & (Join-Path $rootDir "database\setup_postgres.ps1") -DbUser $DbUser -DbPassword $DbPassword -Port $DbPort
} else {
    & (Join-Path $rootDir "database\setup_postgres.ps1") -DbUser $DbUser -DbPassword $DbPassword -Port $DbPort -SkipIfInitialized
}

$env:DB_USER = $DbUser
$env:DB_PASSWORD = $DbPassword
$env:DB_PORT = "$DbPort"

$jarPath = Join-Path $rootDir "backend\target\ecommerce-internacional.jar"
if (-not (Test-Path $jarPath)) {
    Push-Location (Join-Path $rootDir "backend")
    & .\mvnw.cmd -DskipTests package
    Pop-Location
}

Write-Host "`n==> Iniciando ecommerce-internacional.jar en http://localhost:8080 (PostgreSQL 18)..." -ForegroundColor Green
Set-Location (Join-Path $rootDir "backend")
& java --enable-native-access=ALL-UNNAMED -jar target\ecommerce-internacional.jar
