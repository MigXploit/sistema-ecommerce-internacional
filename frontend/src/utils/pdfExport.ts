/*
 * ==============================================================================
 * PROPIEDAD INTELECTUAL Y SELLO DE AUTORÍA — TODOS LOS DERECHOS RESERVADOS (c) 2026
 * Proyecto: Sistema de Comercio Electrónico Internacional (AndesGlobal Trade)
 * Institución: Universidad Mayor de San Andrés (UMSA) - FCPN - INF-241 Paralelo B
 * Autores titulares (Grupo 12):
 *   - BUSTILLOS CHOQUE MIGUEL ANGEL (CI: 13760600)
 *   - MACHICADO MERIDA SANTOS NOE (CI: 9901280)
 *   - MAMANI TARQUI ROLY RIBALDO (CI: 9935783)
 *   - PINTO MAMANI TANIA (CI: 12543265)
 * Prohibida su venta, copia, redistribución o uso sin consentimiento escrito.
 * Llave de Autoría: AGT-G12-2026-BDAD51921460B6F0
 * SHA-256 Maestro: BDAD51921460B6F0CB308DC519834394447B885632A83299EF73624C584B1A94
 * Repositorio original: https://github.com/MigXploit/sistema-ecommerce-internacional
 * ==============================================================================
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SELLO_AUTORIA } from './selloAutoria';

const BRAND_RGB: [number, number, number] = [15, 76, 129];
const DARK_RGB: [number, number, number] = [15, 23, 42];
const MUTED_RGB: [number, number, number] = [71, 85, 105];

function aplicarSelloPdf(doc: jsPDF) {
  const totalPags = doc.getNumberOfPages();
  for (let p = 1; p <= totalPags; p++) {
    doc.setPage(p);
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Propiedad Intelectual UMSA INF-241 Grupo 12 · Llave: ${SELLO_AUTORIA.llaveAutoria} · Prohibida su venta o copia no autorizada`,
      pageW / 2,
      pageH - 4.5,
      { align: 'center' }
    );
  }
}

function crearEncabezadoPdf(
  doc: jsPDF,
  titulo: string,
  subtitulo: string,
  colorBanner: [number, number, number] = BRAND_RGB
) {
  doc.setProperties({
    title: titulo,
    author: SELLO_AUTORIA.autores.join('; '),
    subject: `${SELLO_AUTORIA.proyecto} — ${SELLO_AUTORIA.institucion}`,
    keywords: `UMSA, INF-241, Grupo 12, ${SELLO_AUTORIA.llaveAutoria}, Todos los derechos reservados`,
    creator: `AndesGlobal Trade | Llave ${SELLO_AUTORIA.llaveAutoria}`
  });
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(...colorBanner);
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('AndesGlobal Trade', 14, 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Plataforma de Comercio Electronico Internacional • INF-241 Grupo 12', 14, 17.5);
  doc.text(`Generado: ${new Date().toLocaleString()}`, pageWidth - 14, 17.5, { align: 'right' });

  doc.setTextColor(...DARK_RGB);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(titulo, 14, 36);

  doc.setTextColor(...MUTED_RGB);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(subtitulo, 14, 42);
}

export function formatearFechaCalendarioLocal(raw?: string | Date | null): string {
  const fecha = raw ? new Date(String(raw).includes(' ') && !String(raw).includes('T') ? String(raw).replace(' ', 'T') : raw) : new Date();
  if (Number.isNaN(fecha.getTime())) {
    return new Date().toLocaleString();
  }
  return fecha.toLocaleString(undefined, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function descargarComprobantePdf(datos: any, fechaPersonalizada?: string) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const esNc = datos.tipo_documento === 'NOTA_CREDITO';
  const titulo = esNc
    ? `Nota de Credito Tributaria ${datos.numero}`
    : `Factura Comercial Internacional ${datos.numero}`;
  crearEncabezadoPdf(doc, titulo, `Comprobante Inmutable (RN15 / RN16) • Pedido #${datos.id_pedido}`);

  const fechaMostrar = fechaPersonalizada && fechaPersonalizada.trim()
    ? formatearFechaCalendarioLocal(fechaPersonalizada)
    : formatearFechaCalendarioLocal(datos.fecha || datos.fecha_emision);

  autoTable(doc, {
    startY: 48,
    theme: 'grid',
    headStyles: { fillColor: BRAND_RGB, textColor: 255, fontSize: 9.5 },
    bodyStyles: { fontSize: 9.5, textColor: DARK_RGB },
    head: [['Campo del Comprobante', 'Detalle Registrado']],
    body: [
      ['Tipo de Documento', esNc ? 'NOTA DE CREDITO VINCULADA' : 'FACTURA COMERCIAL'],
      ['Numero Correlativo', String(datos.numero || '')],
      ...(datos.factura_origen_numero ? [['Factura Origen Vinculada', String(datos.factura_origen_numero)]] : []),
      ['Pedido Asociado', `#${datos.id_pedido}`],
      ['Cliente / Destinatario', String(datos.nombre_cliente || 'Cliente Internacional')],
      ['Jurisdiccion / ID Fiscal', `${datos.pais || ''} — ${datos.datos_fiscales_cliente || ''}`],
      ['Fecha de Emision (Calendario Local)', fechaMostrar],
      ['Moneda Congelada (RN02)', String(datos.moneda || 'USD')],
      ['Subtotal Neto', `${Number(datos.subtotal || 0).toFixed(2)} ${datos.moneda || ''}`],
      ['Impuestos y Aranceles Aplicados', `${Number(datos.impuestos || 0).toFixed(2)} ${datos.moneda || ''}`],
      [esNc ? 'TOTAL ACREDITADO' : 'TOTAL FACTURADO', `${Number(datos.total || 0).toFixed(2)} ${datos.moneda || ''}`],
      ['Control de Integridad (RN16)', 'INMUTABLE / SOLO LECTURA (Protegido en Base de Datos)']
    ]
  });

  const finalY = (doc as any).lastAutoTable?.finalY || 160;
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED_RGB);
  doc.text(
    'Documento generado electronicamente bajo cumplimiento normativo RN15 y RN16 (sin alteracion ni borrado fisico).',
    14,
    finalY + 10
  );

  aplicarSelloPdf(doc);
  doc.save(`${esNc ? 'NotaCredito' : 'Factura'}_${datos.numero || 'comprobante'}.pdf`);
}

export function descargarEtiquetaCn23Pdf(datos: any) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  crearEncabezadoPdf(
    doc,
    `Etiqueta de Exportacion y Declaracion CN23 — ${datos.numero_guia}`,
    `Despacho Internacional • Operador: ${datos.operador || ''} • Pedido #${datos.id_pedido}`
  );

  autoTable(doc, {
    startY: 48,
    theme: 'grid',
    headStyles: { fillColor: BRAND_RGB, textColor: 255, fontSize: 9.5 },
    bodyStyles: { fontSize: 9.5, textColor: DARK_RGB },
    head: [['Campo Logistico / Aduanero', 'Valor']],
    body: [
      ['Numero de Guia Unica (RN13)', String(datos.numero_guia || '')],
      ['Etiqueta CN23', String(datos.etiqueta_exportacion || '')],
      ['Operador Logistico', String(datos.operador || '')],
      ['Estado Actual', String(datos.estado || '')],
      ['Entrega Estimada', String(datos.fecha_estimada || '').substring(0, 10)],
      ['Destinatario', `${datos.nombre_cliente || ''} (ID Fiscal: ${datos.datos_fiscales || 'N/A'})`],
      ['Destino Postal', `${datos.linea_direccion || ''}, ${datos.ciudad || ''} — ${datos.nombre_pais || datos.pais_destino || ''} CP ${datos.codigo_postal || ''}`],
      ['Pesos (RN07)', `Fisico: ${datos.peso_fisico_total || '—'} kg | Volumetrico: ${datos.peso_volumetrico_total || '—'} kg | Tasable: ${datos.peso_tasable || '—'} kg`]
    ]
  });

  if (datos.detalles?.length > 0) {
    const startY = ((doc as any).lastAutoTable?.finalY || 120) + 8;
    autoTable(doc, {
      startY,
      theme: 'striped',
      headStyles: { fillColor: DARK_RGB, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      head: [['SKU', 'Producto', 'Partida HS', 'Cantidad', 'Peso Unit.']],
      body: datos.detalles.map((d: any) => [
        String(d.codigo || ''),
        String(d.nombre_producto || ''),
        String(d.codigo_arancelario || ''),
        String(d.cantidad || 0),
        `${d.peso_kg || 0} kg`
      ])
    });
  }

  aplicarSelloPdf(doc);
  doc.save(`Etiqueta_CN23_${datos.numero_guia || 'envio'}.pdf`);
}

export function descargarSeguimientoPdf(resultado: any) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  crearEncabezadoPdf(
    doc,
    `Constancia de Seguimiento Logistico — Guia ${resultado.numero_guia}`,
    `Pedido #${resultado.id_pedido} (${resultado.estado_pedido}) • Estado Envio: ${resultado.estado}`
  );

  autoTable(doc, {
    startY: 48,
    theme: 'grid',
    headStyles: { fillColor: BRAND_RGB, textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 9 },
    head: [['Informacion del Despacho', 'Detalle']],
    body: [
      ['Numero de Guia', String(resultado.numero_guia || '')],
      ['Operador Logistico', String(resultado.operador || '')],
      ['Destinatario', `${resultado.nombre_cliente || ''} — ${resultado.ciudad || ''}, ${resultado.nombre_pais || ''} (${resultado.pais_destino || ''})`],
      ['Entrega Estimada', String(resultado.fecha_estimada || '').substring(0, 10)],
      ['Total Congelado / Peso Tasable', `${Number(resultado.total || 0).toFixed(2)} ${resultado.moneda || ''} • ${resultado.peso_tasable || ''} kg`]
    ]
  });

  if (resultado.eventos?.length > 0) {
    const y1 = ((doc as any).lastAutoTable?.finalY || 105) + 8;
    autoTable(doc, {
      startY: y1,
      theme: 'striped',
      headStyles: { fillColor: DARK_RGB, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 8.5 },
      head: [['Fecha / Hora', 'Estado', 'Detalle de Evento / Aduana']],
      body: resultado.eventos.map((ev: any) => [
        String(ev.fecha || ''),
        String(ev.estado || ''),
        String(ev.detalle || '')
      ])
    });
  }

  aplicarSelloPdf(doc);
  doc.save(`Seguimiento_${resultado.numero_guia || 'envio'}.pdf`);
}

export function descargarAuditoriaPdf(bitacora: any[], filtroEntidad: string) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  crearEncabezadoPdf(
    doc,
    'Bitacora de Auditoria Inmutable (Tabla AUDITORIA — RN17 / RNF08)',
    `Consola Autonoma de Seguridad • Entidad filtrada: ${filtroEntidad} • Registros: ${bitacora.length}`,
    DARK_RGB
  );

  autoTable(doc, {
    startY: 48,
    theme: 'striped',
    headStyles: { fillColor: DARK_RGB, textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 7.5 },
    head: [['ID', 'Fecha / Hora', 'Actor', 'Operacion Critica', 'Entidad', 'Resultado', 'Detalle Trazable']],
    body: bitacora.map((a: any) => [
      `#${a.id_auditoria}`,
      String(a.fecha_hora || '').replace('T', ' ').substring(0, 19),
      String(a.actor || ''),
      String(a.operacion || ''),
      `${a.entidad || ''}${a.id_entidad ? ` #${a.id_entidad}` : ''}`,
      String(a.resultado || ''),
      String(a.detalle || '')
    ])
  });

  aplicarSelloPdf(doc);
  doc.save(`Auditoria_Inmutable_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function descargarDirectorioRbacPdf(cuentas: any[]) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  crearEncabezadoPdf(
    doc,
    'Directorio de Usuarios RBAC y Politica Bcrypt-12 (CU14 / RN18)',
    `Control Autonomo del Oficial de Seguridad • Cuentas registradas: ${cuentas.length}`,
    DARK_RGB
  );

  autoTable(doc, {
    startY: 48,
    theme: 'striped',
    headStyles: { fillColor: DARK_RGB, textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5 },
    head: [['ID', 'Nombre Completo', 'Login', 'Rol RBAC', 'Prefijo Hash Bcrypt', 'Intentos', 'Estado']],
    body: cuentas.map((u: any) => [
      `#${u.id_usuario}`,
      String(u.nombre_completo || ''),
      `@${u.login}`,
      String(u.rol || ''),
      String(u.resumen_hash_bcrypt || ''),
      `${u.intentos_fallidos ?? 0} / 5`,
      u.activo ? 'ACTIVO' : 'DESACTIVADO (RN18)'
    ])
  });

  aplicarSelloPdf(doc);
  doc.save(`Directorio_RBAC_Seguridad_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function descargarReporteGerencialPdf(reporteMulti: any, filtros: any) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  crearEncabezadoPdf(
    doc,
    'Reporte Gerencial Multidimensional (CU12 / RF20)',
    `Filtros: Pais=${filtros.pais}, Venta=${filtros.tipoVenta}, Idioma=${filtros.idioma}, Moneda=${filtros.moneda} • Total Consolidado: $${Number(reporteMulti?.totalConsolidadoUsd || 0).toFixed(2)} USD`
  );

  autoTable(doc, {
    startY: 48,
    theme: 'striped',
    headStyles: { fillColor: BRAND_RGB, textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 8 },
    head: [['Pedido', 'Fecha', 'Cliente', 'Pais', 'Tipo Venta', 'Idioma', 'Total Divisa', 'Equiv. USD', 'Estado', 'Factura / Guia']],
    body: (reporteMulti?.registros || []).map((r: any) => [
      `#${r.id_pedido}`,
      String(r.fecha || '').substring(0, 10),
      String(r.cliente || ''),
      `${r.nombre_pais || ''} (${r.pais || ''})`,
      String(r.tipo_venta || ''),
      String(r.idioma_operacion || ''),
      `${Number(r.total || 0).toFixed(2)} ${r.moneda || ''}`,
      `$${Number(r.equivalente_usd || 0).toFixed(2)}`,
      String(r.estado || ''),
      `${r.numero_factura || '—'} / ${r.numero_guia || '—'}`
    ])
  });

  aplicarSelloPdf(doc);
  doc.save(`Reporte_Multidimensional_${filtros.pais}_${new Date().toISOString().slice(0, 10)}.pdf`);
}
