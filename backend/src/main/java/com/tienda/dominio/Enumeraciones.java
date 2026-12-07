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

package com.tienda.dominio;

/**
 * Enumeraciones oficiales del Modelo de Dominio (Diagrama de Clases D02).
 */
public final class Enumeraciones {
    private Enumeraciones() {}

    public enum EstadoPedido {
        CREADO, PAGADO, PREPARADO, ENVIADO, ENTREGADO, DEVUELTO, CANCELADO
    }

    public enum EstadoPago {
        PENDIENTE, APROBADO, RECHAZADO, REEMBOLSADO
    }

    public enum EstadoEnvio {
        PENDIENTE, EN_TRANSITO, EN_ADUANA, ENTREGADO, DEVUELTO
    }

    public enum EstadoFactura {
        EMITIDA, ANULADA
    }

    public enum MedioPago {
        TARJETA, TRANSFERENCIA, BILLETERA_DIGITAL
    }

    public enum RolUsuario {
        GESTOR_CATALOGO,
        GESTOR_PEDIDOS,
        LOGISTICA,
        FACTURACION,
        ADMINISTRADOR,
        OFICIAL_SEGURIDAD,
        GERENTE
    }

    public enum Moneda {
        USD, BOB, EUR, BRL
    }

    public enum Idioma {
        ES, EN, PT
    }

    public enum TipoVenta {
        MINORISTA, MAYORISTA, PROMOCIONAL
    }
}
