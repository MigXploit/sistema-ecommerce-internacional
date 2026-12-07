/*
 * ==============================================================================
 * PROPIEDAD INTELECTUAL Y SELLO DE AUTORÍA - TODOS LOS DERECHOS RESERVADOS (c) 2026
 * Proyecto: Sistema de Comercio Electrónico Internacional (AndesGlobal Trade)
 * Institución: Universidad Mayor de San Andrés (UMSA) - FCPN - INF-241 Paralelo B
 * Autores titulares (Grupo 12):
 *   * BUSTILLOS CHOQUE MIGUEL ANGEL (CI: 13760600)
 *   * MACHICADO MERIDA SANTOS NOE (CI: 9901280)
 *   * MAMANI TARQUI ROLY RIBALDO (CI: 9935783)
 *   * PINTO MAMANI TANIA (CI: 12543265)
 * Prohibida su venta, copia, redistribución o uso sin consentimiento escrito.
 * Llave de Autoría: AGT-G12-2026-BDAD51921460B6F0
 * SHA-256 Maestro: BDAD51921460B6F0CB308DC519834394447B885632A83299EF73624C584B1A94
 * Repositorio original: https://github.com/MigXploit/sistema-ecommerce-internacional
 * ==============================================================================
 */

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptsDir, '..');
const backendDir = path.join(rootDir, 'backend');
const frontendDir = path.join(rootDir, 'frontend');
const jarPath = path.join(backendDir, 'target', 'ecommerce-internacional.jar');
const modo = (process.argv[2] || 'demo').toLowerCase(); // 'demo' (autónomo H2-PostgreSQL) o 'postgres' (PostgreSQL 18)
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

console.log('============================================================================');
console.log(' SISTEMA DE COMERCIO ELECTRÓNICO INTERNACIONAL (INF-241 - GRUPO 12)');
console.log(` Modo de Base de Datos: ${modo === 'postgres' ? 'PostgreSQL 18 (db_ecommerce_internacional)' : 'Prototipo Autónomo en Memoria (14 Tablas 3FN + Semilla D13)'}`);
console.log('============================================================================');

function obtenerUltimaModificacionMs(ruta) {
  if (!fs.existsSync(ruta)) return 0;
  const stat = fs.statSync(ruta);
  if (!stat.isDirectory()) return stat.mtimeMs;
  let maxMs = stat.mtimeMs;
  for (const entry of fs.readdirSync(ruta, { withFileTypes: true })) {
    const child = path.join(ruta, entry.name);
    const childMs = entry.isDirectory() ? obtenerUltimaModificacionMs(child) : fs.statSync(child).mtimeMs;
    if (childMs > maxMs) maxMs = childMs;
  }
  return maxMs;
}

const jarMtime = fs.existsSync(jarPath) ? fs.statSync(jarPath).mtimeMs : 0;
const srcMtime = Math.max(
  obtenerUltimaModificacionMs(path.join(backendDir, 'src', 'main')),
  obtenerUltimaModificacionMs(path.join(backendDir, 'pom.xml'))
);

if (!fs.existsSync(jarPath) || srcMtime > jarMtime) {
  console.log(
    fs.existsSync(jarPath)
      ? '==> Cambios detectados en backend; reempaquetando ecommerce-internacional.jar...'
      : '==> Empaquetando backend Spring Boot (ecommerce-internacional.jar)...'
  );
  const mvnw = path.join(backendDir, isWin ? 'mvnw.cmd' : 'mvnw');
  const cmd = fs.existsSync(mvnw) ? mvnw : 'mvn';
  const res = spawnSync(cmd, ['-DskipTests', 'package'], {
    cwd: backendDir,
    stdio: 'inherit',
    shell: isWin
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

if (!fs.existsSync(path.join(frontendDir, 'node_modules'))) {
  console.log('==> Instalando dependencias del frontend React/TypeScript...');
  const res = spawnSync(npmCmd, ['install'], {
    cwd: frontendDir,
    stdio: 'inherit',
    shell: isWin
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

if (modo === 'postgres' && !process.env.DB_PASSWORD) {
  console.log('[Aviso] Variable DB_PASSWORD no definida en esta terminal; se intentará conectar con la clave por defecto "postgres".');
  console.log('        Si tu PostgreSQL 18 usa otra contraseña, ejecuta antes: $env:DB_PASSWORD = "tu_clave"');
}

const backendArgs = ['--enable-native-access=ALL-UNNAMED', '-jar', jarPath];
if (modo === 'demo') {
  backendArgs.push('--spring.profiles.active=demo');
}

console.log('==> Iniciando Backend Spring Boot en http://localhost:8080 ...');
const backend = spawn('java', backendArgs, {
  cwd: backendDir,
  stdio: 'inherit',
  shell: false
});

console.log('==> Iniciando Frontend React/TypeScript en http://localhost:5173 ...');
const frontend = spawn(npmCmd, ['run', 'dev'], {
  cwd: frontendDir,
  stdio: 'inherit',
  shell: isWin
});

let cerrando = false;
const finalizar = () => {
  if (cerrando) return;
  cerrando = true;
  try { backend.kill(); } catch {}
  try { frontend.kill(); } catch {}
  process.exit(0);
};

process.on('SIGINT', finalizar);
process.on('SIGTERM', finalizar);
backend.on('exit', (code) => {
  if (!cerrando && code !== 0) {
    console.error(`[!] El backend terminó con código ${code}. Verifique si el puerto 8080 ya está en uso.`);
  }
});
