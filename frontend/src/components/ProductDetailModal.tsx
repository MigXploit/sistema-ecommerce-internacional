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

import React, { useEffect, useState } from 'react';
import { Minus, Package, Plus, Scale, ShieldCheck, ShoppingCart, X } from 'lucide-react';
import { IdiomaCode, TEXTOS } from '../i18n';
import { StatusBadge } from './StatusBadge';

interface ProductDetailModalProps {
  producto: any | null;
  idioma: IdiomaCode;
  onCerrar: () => void;
  onAgregarCantidad: (producto: any, cantidad: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  producto,
  idioma,
  onCerrar,
  onAgregarCantidad
}) => {
  const [cantidad, setCantidad] = useState(1);
  const [imgError, setImgError] = useState(false);
  const t = TEXTOS[idioma];

  useEffect(() => {
    setCantidad(1);
    setImgError(false);
  }, [producto?.id_producto]);

  useEffect(() => {
    if (!producto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [producto, onCerrar]);

  if (!producto) return null;

  const pesoTasableUnit = Math.max(Number(producto.peso_kg || 0), Number(producto.pesoVolumetricoKg || 0));

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div className="modal-box" style={{ maxWidth: '780px', padding: 0, overflow: 'hidden' }} role="dialog" aria-label={producto.nombre_localizado}>
        <div className="quickview-grid">
          <div className="quickview-media">
            {imgError || !producto.imagen_url ? (
              <div className="product-img-fallback" style={{ height: '100%' }}>
                <Package size={44} color="#0F4C81" />
                <span className="mono">{producto.categoria} • {producto.codigo}</span>
              </div>
            ) : (
              <img
                src={producto.imagen_url}
                alt={producto.nombre_localizado}
                onError={() => setImgError(true)}
              />
            )}
            <span className="quickview-cat-badge">
              <StatusBadge estado="ACTIVO" texto={producto.categoria} />
            </span>
          </div>

          <div className="quickview-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
              <div>
                <div className="mono" style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  SKU: <strong>{producto.codigo}</strong> • {t.codigoHs}: <strong>{producto.codigo_arancelario}</strong>
                </div>
                <h2 style={{ margin: '6px 0 0', fontSize: '21px', fontWeight: 800, lineHeight: 1.25 }}>
                  {producto.nombre_localizado}
                </h2>
              </div>
              <button className="btn btn-sm btn-outline" onClick={onCerrar} aria-label="Cerrar">
                <X size={16} />
              </button>
            </div>

            <p style={{ margin: '10px 0', color: 'var(--color-text-muted)', fontSize: '14px', lineHeight: 1.55 }}>
              {producto.descripcion_localizada}
            </p>

            <div className="quickview-price-box">
              <div>
                <div className="price-tag" style={{ fontSize: '26px' }}>
                  {producto.simboloMoneda} {Number(producto.precioConvertido).toFixed(2)}{' '}
                  <small style={{ fontSize: '13px', fontWeight: 700 }}>{producto.moneda}</small>
                </div>
                {producto.moneda !== 'USD' && (
                  <div className="price-usd-ref">
                    {t.refBaseUsd}: ${Number(producto.precio_base_usd).toFixed(2)} USD (1 USD = {producto.tasaAplicada} {producto.moneda})
                  </div>
                )}
              </div>
              <StatusBadge estado="APROBADO" texto={`${t.stockDisponible}: ${producto.stock}`} />
            </div>

            <div className="quickview-specs">
              <div className="quickview-spec-item">
                <Scale size={14} />
                <span>Peso físico: <strong className="mono">{producto.peso_kg} kg</strong></span>
              </div>
              <div className="quickview-spec-item">
                <Package size={14} />
                <span>Dim.: <strong className="mono">{producto.dimensiones} cm</strong></span>
              </div>
              <div className="quickview-spec-item">
                <Scale size={14} />
                <span>Volumétrico: <strong className="mono">{producto.pesoVolumetricoKg} kg</strong></span>
              </div>
              <div className="quickview-spec-item">
                <ShieldCheck size={14} />
                <span>Tasable u.: <strong className="mono">{pesoTasableUnit.toFixed(3)} kg</strong></span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: 'auto', paddingTop: '14px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', border: '1px solid var(--color-border-strong)', borderRadius: '8px', padding: '4px' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  style={{ border: 'none' }}
                  disabled={cantidad <= 1}
                  onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                  aria-label="Menos"
                >
                  <Minus size={14} />
                </button>
                <strong className="mono" style={{ minWidth: '28px', textAlign: 'center', fontSize: '14px' }}>
                  {cantidad}
                </strong>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  style={{ border: 'none' }}
                  disabled={cantidad >= producto.stock}
                  onClick={() => setCantidad((c) => Math.min(producto.stock, c + 1))}
                  aria-label="Más"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-accent"
                style={{ flex: 1, padding: '11px 16px' }}
                onClick={() => {
                  onAgregarCantidad(producto, cantidad);
                  onCerrar();
                }}
              >
                <ShoppingCart size={16} /> {t.agregarCarrito} ({producto.simboloMoneda} {(Number(producto.precioConvertido) * cantidad).toFixed(2)})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
