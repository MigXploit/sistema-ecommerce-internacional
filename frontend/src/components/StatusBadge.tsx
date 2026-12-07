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

import React from 'react';
import { Lock } from 'lucide-react';

interface StatusBadgeProps {
  estado: string;
  texto?: string;
}

const ESTADOS_VERDES = new Set([
  'APROBADO',
  'ENTREGADO',
  'EMITIDA',
  'ACTIVO',
  'HABILITADO',
  'EXITOSO',
  'FACTURA'
]);

const ESTADOS_AMBAR = new Set([
  'PENDIENTE',
  'CREADO',
  'PAGADO',
  'PREPARADO',
  'ENVIADO',
  'EN_TRANSITO',
  'EN_ADUANA',
  'REEMBOLSADO',
  'NOTA_CREDITO',
  'PENDIENTE_INSPECCION'
]);

const ESTADOS_ROJOS = new Set([
  'RECHAZADO',
  'CANCELADO',
  'DEVUELTO',
  'PRODUCTO_DEFECTUOSO',
  'DANO_TRANSPORTE',
  'ERROR_ENVIO',
  'RECHAZO_ADUANA',
  'ANULADA',
  'INACTIVO',
  'DESACTIVADO'
]);

export const StatusBadge: React.FC<StatusBadgeProps> = ({ estado, texto }) => {
  const norm = (estado || '').toUpperCase();
  let clase = 'status-neutral';

  if (ESTADOS_VERDES.has(norm)) {
    clase = 'status-ok';
  } else if (ESTADOS_AMBAR.has(norm)) {
    clase = 'status-warn';
  } else if (
    ESTADOS_ROJOS.has(norm) ||
    norm.includes('BLOQUEADO') ||
    norm.includes('RECHAZADO') ||
    norm.includes('FALLIDO')
  ) {
    clase = 'status-err';
  }

  return <span className={`status-badge ${clase}`}>{texto || estado}</span>;
};

export const ImmutableTag: React.FC<{ label?: string }> = ({ label = 'INMUTABLE / SOLO LECTURA' }) => (
  <span className="immutable-pill" title="Registro protegido contra edición o borrado físico (RN16 / RN17 / RNF08)">
    <Lock size={13} strokeWidth={2.2} /> {label}
  </span>
);
