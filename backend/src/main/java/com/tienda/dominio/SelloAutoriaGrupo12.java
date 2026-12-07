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

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Sello criptográfico e informativo de autoría y propiedad intelectual del proyecto.
 * Compilado directamente en el bytecode del sistema para acreditar titularidad del Grupo 12.
 */
public final class SelloAutoriaGrupo12 {

    public static final String PROYECTO = "Sistema de Comercio Electrónico Internacional (AndesGlobal Trade)";
    public static final String INSTITUCION = "Universidad Mayor de San Andrés (UMSA) — FCPN — Carrera de Informática — INF-241 Paralelo B";
    public static final List<String> AUTORES = List.of(
            "BUSTILLOS CHOQUE MIGUEL ANGEL (CI: 13760600)",
            "MACHICADO MERIDA SANTOS NOE (CI: 9901280)",
            "MAMANI TARQUI ROLY RIBALDO (CI: 9935783)",
            "PINTO MAMANI TANIA (CI: 12543265)"
    );
    public static final String LICENCIA =
            "Todos los derechos reservados (c) 2026 Grupo 12 UMSA INF-241. Prohibida su venta, copia, redistribución o uso comercial sin consentimiento escrito de los autores.";
    public static final String LLAVE_AUTORIA = "AGT-G12-2026-BDAD51921460B6F0";
    public static final String SHA256_MAESTRO = "BDAD51921460B6F0CB308DC519834394447B885632A83299EF73624C584B1A94";
    public static final String REPOSITORIO = "https://github.com/MigXploit/sistema-ecommerce-internacional";
    public static final String FECHA_ENTREGA = "07/12/2026";

    private SelloAutoriaGrupo12() {
    }

    /**
     * Devuelve el mapa inmutable con el certificado de autoría para exposición en diagnósticos del sistema.
     */
    public static Map<String, Object> resumen() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("proyecto", PROYECTO);
        data.put("institucion", INSTITUCION);
        data.put("autores", AUTORES);
        data.put("licencia", LICENCIA);
        data.put("llaveAutoria", LLAVE_AUTORIA);
        data.put("sha256Maestro", SHA256_MAESTRO);
        data.put("repositorio", REPOSITORIO);
        data.put("fechaEntrega", FECHA_ENTREGA);
        return Map.copyOf(data);
    }
}
