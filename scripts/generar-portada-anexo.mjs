import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(path.join(rootDir, 'frontend', 'package.json'));
const { jsPDF } = require('jspdf');
const autoTable = require('jspdf-autotable').default || require('jspdf-autotable');

// Recibe JSON por argv[2]: { basePages, outputPath, items: [{ codigo, pestana, rol, login, paginas, inicio, fin }] }
const cfgArg = process.argv[2];
if (!cfgArg) {
  console.error('Uso: node scripts/generar-portada-anexo.mjs <ruta_json_config>');
  process.exit(1);
}

const cfg = JSON.parse(fs.readFileSync(cfgArg, 'utf8'));

function winAnsi(str) {
  return String(str || '')
    .replace(/→/g, ' -> ')
    .replace(/←/g, ' <- ')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/•/g, '·')
    .replace(/\u00A0/g, ' ');
}

const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
const pageW = doc.internal.pageSize.getWidth();
const pageH = doc.internal.pageSize.getHeight();
const margin = 16;
const contentW = pageW - margin * 2;
let y = 18;

const INK_DARK = [15, 23, 42];
const INK = [30, 41, 59];
const MUTED = [100, 116, 139];
const RULE = [203, 213, 225];
const RULE_SOFT = [226, 232, 240];
const ACCENT = [15, 76, 129];

// Masthead
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.setTextColor(...MUTED);
doc.text(winAnsi('ANDESGLOBAL TRADE  ·  UMSA · INF-241 (GRUPO 12)'), margin, y);
doc.text(winAnsi('ANEXO DOCUMENTAL  ·  GUÍA DE PESTAÑAS'), pageW - margin, y, { align: 'right' });
doc.setDrawColor(...RULE);
doc.setLineWidth(0.3);
doc.line(margin, y + 2.4, pageW - margin, y + 2.4);
y += 12;

// Título principal editorial
doc.setFillColor(...ACCENT);
doc.roundedRect(margin, y - 1, 2.4, 24, 1, 1, 'F');

doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(...ACCENT);
doc.text(winAnsi('ANEXO AL INFORME DE ANÁLISIS Y DISEÑO'), margin + 6, y + 2.5);

doc.setFont('helvetica', 'bold');
doc.setFontSize(22);
doc.setTextColor(...INK_DARK);
doc.text(winAnsi('Manuales de Usuario por Rol'), margin + 6, y + 11.8);

doc.setFont('helvetica', 'normal');
doc.setFontSize(10.2);
doc.setTextColor(71, 85, 105);
doc.text(winAnsi('Mapa general de responsabilidades y guías operativas paso a paso'), margin + 6, y + 18.2);
y += 32;

const intro = `A continuación de las ${cfg.basePages} páginas del informe técnico principal, este anexo reúne el mapa general de coordinación del equipo y los ocho manuales individuales de operación. La siguiente tabla indica el rango exacto de páginas de cada guía para facilitar la lectura digital y la colocación de pestañas separadoras en el ejemplar impreso.`;
doc.setFont('helvetica', 'normal');
doc.setFontSize(9.6);
doc.setTextColor(...INK);
const introLs = doc.splitTextToSize(winAnsi(intro), contentW);
doc.text(introLs, margin, y, { lineHeightFactor: 1.45 });
y += introLs.length * 4.7 + 8;

// Encabezado de tabla
doc.setFont('helvetica', 'bold');
doc.setFontSize(7.6);
doc.setTextColor(...ACCENT);
doc.text(winAnsi('ÍNDICE DE ANEXO Y SEPARADORES'), margin, y);
doc.setFont('helvetica', 'bold');
doc.setFontSize(12.5);
doc.setTextColor(...INK_DARK);
doc.text(winAnsi('Guía de Pestañas y Ubicación Exacta de Páginas'), margin, y + 5.2);
doc.setDrawColor(...RULE_SOFT);
doc.line(margin, y + 7.4, margin + contentW, y + 7.4);
doc.setDrawColor(...ACCENT);
doc.setLineWidth(0.8);
doc.line(margin, y + 7.4, margin + 22, y + 7.4);
doc.setLineWidth(0.2);
y += 12;

const filas = cfg.items.map((it) => [
  winAnsi(it.pestana),
  winAnsi(it.titulo),
  winAnsi(it.login || '—'),
  `${it.paginas} pág${it.paginas === 1 ? '.' : 's.'}`,
  it.inicio === it.fin ? `Pág. ${it.inicio}` : `Págs. ${it.inicio} – ${it.fin}`
]);

autoTable(doc, {
  startY: y,
  margin: { left: margin, right: margin },
  head: [['Pestaña sugerida', 'Manual / Rol del sistema', 'Usuario demo', 'Extensión', 'Ubicación en PDF']],
  body: filas,
  theme: 'plain',
  styles: {
    fontSize: 8.6,
    cellPadding: { top: 3.3, bottom: 3.3, left: 2.8, right: 2.8 },
    textColor: INK,
    lineColor: RULE_SOFT,
    lineWidth: { bottom: 0.25 }
  },
  headStyles: {
    fillColor: [241, 245, 249],
    textColor: INK_DARK,
    fontStyle: 'bold',
    fontSize: 8.3,
    lineColor: RULE,
    lineWidth: { top: 0.35, bottom: 0.45 }
  },
  columnStyles: {
    0: { cellWidth: 28, fontStyle: 'bold', textColor: ACCENT },
    1: { cellWidth: 57, fontStyle: 'bold' },
    2: { cellWidth: 43, font: 'courier', fontSize: 7.9 },
    3: { cellWidth: 20, halign: 'center' },
    4: { cellWidth: 30, halign: 'right', fontStyle: 'bold', textColor: INK_DARK }
  },
  alternateRowStyles: { fillColor: [250, 251, 253] }
});

y = doc.lastAutoTable.finalY + 9;

// Nota práctica para impresión y pestañas
const totalPags = cfg.totalPages;
const hojasDoble = Math.ceil(totalPags / 2);
const tipTxt = `Sugerencia para armado físico: este documento combinado suma ${totalPags} páginas (${hojasDoble} hojas impresas a doble cara). Coloca cada pestaña adhesiva sobre la primera página indicada en la columna «Ubicación en PDF» para abrir de inmediato el manual de cualquier rol durante la defensa.`;

doc.setFillColor(239, 246, 255);
doc.roundedRect(margin, y, contentW, 18, 2, 2, 'F');
doc.setFillColor(...ACCENT);
doc.rect(margin, y, 1.8, 18, 'F');
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.setTextColor(30, 58, 138);
const tipLs = doc.splitTextToSize(winAnsi(tipTxt), contentW - 10);
doc.text(tipLs, margin + 5.5, y + 5.6, { lineHeightFactor: 1.4 });

// Pie
doc.setDrawColor(...RULE_SOFT);
doc.line(margin, pageH - 12.5, pageW - margin, pageH - 12.5);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.4);
doc.setTextColor(...MUTED);
doc.text(winAnsi('AndesGlobal Trade  ·  Anexo: Manuales de Usuario por Rol'), margin, pageH - 8.2);
doc.text(winAnsi(`Página ${cfg.anexoPage} de ${totalPags}`), pageW - margin, pageH - 8.2, { align: 'right' });

fs.writeFileSync(cfg.outputPath, Buffer.from(doc.output('arraybuffer')));
console.log(`Portada de anexo generada (${cfg.outputPath})`);
