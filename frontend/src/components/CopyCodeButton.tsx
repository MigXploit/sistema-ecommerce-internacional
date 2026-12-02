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
