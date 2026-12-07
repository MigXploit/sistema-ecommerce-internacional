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
# Iniciar Backend Spring Boot en Modo Autónomo de Prototipo
# =============================================================================
$ErrorActionPreference = "Stop"
$rootDir = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

$jarPath = Join-Path $rootDir "backend\target\ecommerce-internacional.jar"
if (-not (Test-Path $jarPath)) {
    Push-Location (Join-Path $rootDir "backend")
    & .\mvnw.cmd -DskipTests package
    Pop-Location
}

Write-Host "`n==> Iniciando ecommerce-internacional.jar (Perfil Prototipo Autónomo) en http://localhost:8080 ..." -ForegroundColor Cyan
Set-Location (Join-Path $rootDir "backend")
& java --enable-native-access=ALL-UNNAMED -jar target\ecommerce-internacional.jar --spring.profiles.active=demo
