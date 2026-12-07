@echo off
REM ==============================================================================
REM PROPIEDAD INTELECTUAL Y SELLO DE AUTORÍA - TODOS LOS DERECHOS RESERVADOS (c) 2026
REM Proyecto: Sistema de Comercio Electrónico Internacional (AndesGlobal Trade)
REM Institución: Universidad Mayor de San Andrés (UMSA) - FCPN - INF-241 Paralelo B
REM Autores titulares (Grupo 12):
REM   * BUSTILLOS CHOQUE MIGUEL ANGEL (CI: 13760600)
REM   * MACHICADO MERIDA SANTOS NOE (CI: 9901280)
REM   * MAMANI TARQUI ROLY RIBALDO (CI: 9935783)
REM   * PINTO MAMANI TANIA (CI: 12543265)
REM Prohibida su venta, copia, redistribución o uso sin consentimiento escrito.
REM Llave de Autoría: AGT-G12-2026-BDAD51921460B6F0
REM SHA-256 Maestro: BDAD51921460B6F0CB308DC519834394447B885632A83299EF73624C584B1A94
REM Repositorio original: https://github.com/MigXploit/sistema-ecommerce-internacional
REM ==============================================================================
chcp 65001 >nul
title Frontend React/TypeScript - Comercio Electronico Internacional
cd /d "%~dp0..\frontend"
if not exist "node_modules" (
    call npm.cmd install
)
call npm.cmd run dev
pause
