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
import { Globe, Lock, Package, Radar, Scale, ShieldCheck, User } from 'lucide-react';
import { IdiomaCode, TEXTOS } from '../i18n';
import { SELLO_AUTORIA } from '../utils/selloAutoria';

interface FooterGlobalProps {
  idioma: IdiomaCode;
  onNavegar: (v: 'TIENDA' | 'MIS_PEDIDOS' | 'RASTREO' | 'AUTH') => void;
  autenticado: boolean;
}

export const FooterGlobal: React.FC<FooterGlobalProps> = ({ idioma, onNavegar, autenticado }) => {
  const t = TEXTOS[idioma];

  return (
    <footer className="mp-footer">
      <div className="mp-footer-inner">
        <div className="mp-footer-col">
          <div className="icon-inline" style={{ fontSize: '16px', fontWeight: 800, color: '#FFFFFF', marginBottom: '8px' }}>
            <Globe size={18} color="#34D399" /> {t.marca}
          </div>
          <p style={{ margin: 0, fontSize: '12px', color: '#94A3B8', lineHeight: 1.6, maxWidth: '340px' }}>
            {t.footerDesc}
          </p>
          <div className="mono" style={{ marginTop: '10px', fontSize: '11px', color: '#64748B' }}>
            UMSA • INF-241 Paralelo "B" • Grupo 12
          </div>
        </div>

        <div className="mp-footer-col">
          <div className="mp-footer-heading">{t.footerNavegacion}</div>
          <div className="mp-footer-links">
            <button type="button" className="mp-footer-link" onClick={() => onNavegar('TIENDA')}>
              <Globe size={13} /> {t.tienda}
            </button>
            <button type="button" className="mp-footer-link" onClick={() => onNavegar('MIS_PEDIDOS')}>
              <Package size={13} /> {t.misPedidos}
            </button>
            <button type="button" className="mp-footer-link" onClick={() => onNavegar('RASTREO')}>
              <Radar size={13} /> {t.rastrearEnvio}
            </button>
            {!autenticado && (
              <button type="button" className="mp-footer-link" onClick={() => onNavegar('AUTH')}>
                <User size={13} /> {t.iniciarSesion} / {t.registrarse}
              </button>
            )}
          </div>
        </div>

        <div className="mp-footer-col">
          <div className="mp-footer-heading">{t.footerCumplimiento}</div>
          <div className="mp-footer-seals">
            <span className="mp-footer-seal"><ShieldCheck size={13} color="#34D399" /> PCI DSS Tokenizado (RN11)</span>
            <span className="mp-footer-seal"><Scale size={13} color="#38BDF8" /> Aranceles HS y Peso Tasable (RN07)</span>
            <span className="mp-footer-seal"><Lock size={13} color="#FBBF24" /> Facturas y Auditoría Inmutables (RN16 / RN17)</span>
          </div>
        </div>
      </div>

      <div className="mp-footer-bottom">
        <span>
          © 2026 AndesGlobal Trade — Todos los derechos reservados (Grupo 12 UMSA INF-241) · Prohibida su venta · Llave: {SELLO_AUTORIA.llaveAutoria}
        </span>
        <span className="mono">ES • EN • PT | USD • BRL • BOB • EUR</span>
      </div>
    </footer>
  );
};
