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

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';

export interface ColumnaTabla<T = any> {
  key: string;
  titulo: string;
  mono?: boolean;
  render?: (fila: T) => React.ReactNode;
}

interface OperationalTableProps<T = any> {
  titulo: string;
  subtitulo?: string;
  accionesCabecera?: React.ReactNode;
  filtrosSlot?: React.ReactNode;
  columnas: ColumnaTabla<T>[];
  datos: T[];
  filasPorPagina?: number;
  emptyMessage?: string;
  buscable?: boolean;
}

export function OperationalTable<T = any>({
  titulo,
  subtitulo,
  accionesCabecera,
  filtrosSlot,
  columnas,
  datos,
  filasPorPagina = 8,
  emptyMessage = 'No se encontraron registros para el criterio seleccionado.',
  buscable = true
}: OperationalTableProps<T>) {
  const [pagina, setPagina] = useState(1);
  const [filtroTexto, setFiltroTexto] = useState('');

  const datosFiltrados = useMemo(() => {
    const q = filtroTexto.trim().toLowerCase();
    if (!q) return datos;
    return datos.filter((fila) =>
      Object.values(fila as Record<string, unknown>).some((val) => {
        if (val === null || val === undefined) return false;
        if (typeof val === 'object') {
          try {
            return JSON.stringify(val).toLowerCase().includes(q);
          } catch {
            return false;
          }
        }
        return String(val).toLowerCase().includes(q);
      })
    );
  }, [datos, filtroTexto]);

  useEffect(() => {
    setPagina(1);
  }, [datosFiltrados.length]);

  const totalPaginas = Math.max(1, Math.ceil(datosFiltrados.length / filasPorPagina));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const inicio = (paginaSegura - 1) * filasPorPagina;
  const filasVisibles = datosFiltrados.slice(inicio, inicio + filasPorPagina);

  return (
    <section className="op-table-card">
      <div className="op-table-header">
        <div>
          <h4 className="section-subtitle" style={{ margin: 0 }}>{titulo}</h4>
          {subtitulo && (
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              {subtitulo}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          {buscable && datos.length > 0 && (
            <div className="op-table-search">
              <Search size={14} className="op-table-search-icon" />
              <input
                value={filtroTexto}
                placeholder="Filtrar tabla..."
                aria-label="Filtrar registros en tabla"
                onChange={(e) => setFiltroTexto(e.target.value)}
              />
              {filtroTexto.length > 0 && (
                <button
                  type="button"
                  className="op-table-search-clear"
                  onClick={() => setFiltroTexto('')}
                  aria-label="Limpiar filtro"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          )}
          {accionesCabecera}
        </div>
      </div>

      {filtrosSlot && <div className="op-table-filters">{filtrosSlot}</div>}

      <div className="op-table-scroll">
        <table className="op-table">
          <thead>
            <tr>
              {columnas.map((col) => (
                <th key={col.key}>{col.titulo}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filasVisibles.length === 0 ? (
              <tr>
                <td colSpan={columnas.length} style={{ textAlign: 'center', padding: '24px', color: 'var(--color-text-muted)' }}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              filasVisibles.map((fila, idx) => (
                <tr key={idx}>
                  {columnas.map((col) => (
                    <td key={col.key} className={col.mono ? 'mono' : undefined}>
                      {col.render ? col.render(fila) : (fila as any)[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="op-table-pagination">
        <span className="mono">
          Mostrando {datosFiltrados.length === 0 ? 0 : inicio + 1}–{Math.min(inicio + filasPorPagina, datosFiltrados.length)} de {datosFiltrados.length} registros
          {filtroTexto.trim() ? ` (filtrados de ${datos.length})` : ''}
        </span>
        {totalPaginas > 1 && (
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <button
              className="btn btn-sm btn-outline"
              disabled={paginaSegura <= 1}
              onClick={() => setPagina(paginaSegura - 1)}
            >
              <ChevronLeft size={14} /> Anterior
            </button>
            <span className="mono" style={{ padding: '0 6px' }}>
              Pág. {paginaSegura} / {totalPaginas}
            </span>
            <button
              className="btn btn-sm btn-outline"
              disabled={paginaSegura >= totalPaginas}
              onClick={() => setPagina(paginaSegura + 1)}
            >
              Siguiente <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
