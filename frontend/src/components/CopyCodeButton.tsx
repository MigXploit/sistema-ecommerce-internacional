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
import { Check, Copy } from 'lucide-react';
import { toastInfo } from '../utils/alerts';

interface CopyCodeButtonProps {
  valor: string;
  etiqueta?: string;
}

export const CopyCodeButton: React.FC<CopyCodeButtonProps> = ({ valor, etiqueta = 'Código copiado' }) => {
  const [copiado, setCopiado] = useState(false);

  const copiar = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(valor);
      setCopiado(true);
      toastInfo(etiqueta, valor);
      setTimeout(() => setCopiado(false), 1600);
    } catch {
      toastInfo(etiqueta, valor);
    }
  };

  return (
    <button
      type="button"
      className={`copy-code-btn ${copiado ? 'copied' : ''}`}
      onClick={copiar}
      title={`Copiar ${valor}`}
      aria-label={`Copiar ${valor}`}
    >
      {copiado ? <Check size={12} /> : <Copy size={12} />}
    </button>
  );
};
