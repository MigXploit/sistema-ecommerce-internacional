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

import React, { useState } from 'react';
import { Eye, Package, ShoppingCart } from 'lucide-react';
import { IdiomaCode, TEXTOS } from '../i18n';
import { StatusBadge } from './StatusBadge';

interface ProductCardProps {
  producto: any;
  idioma: IdiomaCode;
  onAgregar: (producto: any) => void;
  onVerDetalle?: (producto: any) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ producto, idioma, onAgregar, onVerDetalle }) => {
  const [imgCargada, setImgCargada] = useState(false);
  const [imgError, setImgError] = useState(false);
  const t = TEXTOS[idioma];

  return (
    <article className="product-card">
      {/* Contenedor 4:3 con skeleton animado y Quick View (DESIGN.md §3.B) */}
      <div
        className={`product-media-4x3 ${onVerDetalle ? 'product-media-clickable' : ''}`}
        onClick={() => onVerDetalle?.(producto)}
      >
        {!imgCargada && <div className="product-skeleton" />}
        {imgError || !producto.imagen_url ? (
          <div className="product-img-fallback">
            <Package size={36} color="#0F4C81" />
            <span className="mono">{producto.categoria} • {producto.codigo}</span>
          </div>
        ) : (
          <img
            className="product-img"
            src={producto.imagen_url}
            alt={producto.nombre_localizado}
            style={{ opacity: imgCargada ? 1 : 0 }}
            onLoad={() => setImgCargada(true)}
            onError={() => {
              setImgError(true);
              setImgCargada(true);
            }}
          />
        )}
        {onVerDetalle && (
          <button
            type="button"
            className="product-quickview-pill"
            onClick={(e) => {
              e.stopPropagation();
              onVerDetalle(producto);
            }}
          >
            <Eye size={13} /> {t.verFicha}
          </button>
        )}
      </div>

      <div className="product-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <StatusBadge estado="ACTIVO" texto={producto.categoria} />
          <span className="mono" style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
            {producto.codigo}
          </span>
        </div>

        <h3
          className="product-title"
          style={onVerDetalle ? { cursor: 'pointer' } : undefined}
          onClick={() => onVerDetalle?.(producto)}
        >
          {producto.nombre_localizado}
        </h3>
        <p className="product-desc">{producto.descripcion_localizada}</p>

        <div className="product-meta-mono">
          {t.codigoHs}: <b>{producto.codigo_arancelario}</b> • {producto.peso_kg} kg ({producto.dimensiones} cm → Vol: {producto.pesoVolumetricoKg} kg)
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '8px', gap: '8px' }}>
          <div className="product-price-block">
            <span className="price-tag">
              {producto.simboloMoneda} {Number(producto.precioConvertido).toFixed(2)}{' '}
              <small style={{ fontSize: '12px', fontWeight: 600 }}>{producto.moneda}</small>
            </span>
            {producto.moneda !== 'USD' && (
              <span className="price-usd-ref">
                {t.refBaseUsd}: ${Number(producto.precio_base_usd).toFixed(2)} USD
              </span>
            )}
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-accent)', marginTop: '2px' }}>
              ● {t.stockDisponible}: <span className="mono">{producto.stock}</span>
            </span>
          </div>

          <button className="btn btn-accent" onClick={() => onAgregar(producto)}>
            <ShoppingCart size={16} /> {t.agregarCarrito}
          </button>
        </div>
      </div>
    </article>
  );
};
