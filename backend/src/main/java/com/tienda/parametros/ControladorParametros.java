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

package com.tienda.parametros;

import com.tienda.dominio.CalculadorDominio;
import com.tienda.dominio.SelloAutoriaGrupo12;
import com.tienda.seguridad.FiltroSeguridadRbac;
import com.tienda.seguridad.ServicioAuditoria;
import com.tienda.seguridad.ServicioJwtRs256;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Módulo de Administración de Parámetros Operativos (CU13, RF22, RNF09, RN20).
 * Separado estrictamente del módulo de Seguridad: configura países, monedas, idiomas,
 * tasas impositivas y operadores logísticos sin acceso a claves ni auditoría.
 */
@RestController
public class ControladorParametros {

    private final JdbcTemplate jdbc;
    private final ServicioAuditoria auditoria;

    public ControladorParametros(JdbcTemplate jdbc, ServicioAuditoria auditoria) {
        this.jdbc = jdbc;
        this.auditoria = auditoria;
    }

    @GetMapping("/api/salud")
    public Map<String, Object> saludSistema() {
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("estado", "OPERATIVO");
        resp.put("sistema", "Comercio Electrónico Internacional - Grupo 12");
        resp.put("autoria", SelloAutoriaGrupo12.resumen());
        return resp;
    }

    @GetMapping("/api/parametros/publicos")
    public Map<String, Object> obtenerParametrosPublicos() {
        var monedas = jdbc.queryForList("SELECT * FROM param_moneda WHERE habilitada = TRUE ORDER BY es_base DESC, codigo_moneda ASC");
        var idiomas = jdbc.queryForList("SELECT * FROM param_idioma WHERE habilitado = TRUE ORDER BY es_defecto DESC, codigo_idioma ASC");
        var paises = jdbc.queryForList("SELECT * FROM param_pais ORDER BY habilitado DESC, nombre ASC");
        var operadores = jdbc.queryForList("SELECT * FROM param_operador_logistico WHERE activo = TRUE ORDER BY tarifa_base_usd ASC");
        var tasasRaw = jdbc.queryForList("""
            SELECT tc.moneda_destino, tc.tasa, tc.fecha
            FROM tipo_cambio tc
            WHERE tc.id_tipo_cambio IN (
                SELECT MAX(id_tipo_cambio) FROM tipo_cambio WHERE moneda_origen = 'USD' GROUP BY moneda_destino
            )
            ORDER BY tc.moneda_destino
        """);
        List<Map<String, Object>> tasas = new ArrayList<>();
        for (var t : tasasRaw) {
            Map<String, Object> fila = new LinkedHashMap<>(t);
            Object fObj = t.get("fecha");
            boolean vigente = true;
            if (fObj instanceof Timestamp ts) {
                vigente = Duration.between(ts.toInstant(), Instant.now()).toHours() <= 24;
            }
            fila.put("vigente24h", vigente);
            tasas.add(fila);
        }
        return Map.of(
                "monedas", monedas,
                "idiomas", idiomas,
                "paises", paises,
                "operadores", operadores,
                "tasasCambio", tasas
        );
    }

    @GetMapping("/api/parametros/aranceles")
    public List<Map<String, Object>> listarAranceles() {
        return jdbc.queryForList("""
            SELECT a.*, p.nombre AS nombre_pais
            FROM param_arancel a
            JOIN param_pais p ON p.codigo_pais = a.codigo_pais
            ORDER BY a.codigo_pais, a.codigo_arancelario
        """);
    }

    public record GuardarArancelReq(String codigoPais, String codigoArancelario, String descripcionPartida, BigDecimal tasaArancel, boolean restringido) {}

    @PostMapping("/api/parametros/aranceles")
    @Transactional
    public ResponseEntity<?> guardarArancel(@RequestBody GuardarArancelReq req, HttpServletRequest httpReq) {
        var sesion = (ServicioJwtRs256.SesionToken) httpReq.getAttribute(FiltroSeguridadRbac.ATTR_SESION);
        if (req.codigoPais() == null || req.codigoPais().isBlank()
                || req.codigoArancelario() == null || req.codigoArancelario().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El país y código arancelario HS son obligatorios."));
        }
        if (req.tasaArancel() == null || req.tasaArancel().compareTo(BigDecimal.ZERO) < 0 || req.tasaArancel().compareTo(BigDecimal.ONE) > 0) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La tasa arancelaria debe estar entre 0.00 y 1.00."));
        }
        String pais = req.codigoPais().trim().toUpperCase();
        String hs = req.codigoArancelario().trim();
        String desc = (req.descripcionPartida() != null && !req.descripcionPartida().isBlank())
                ? req.descripcionPartida().trim()
                : "Partida arancelaria HS " + hs;
        Integer existe = jdbc.queryForObject(
                "SELECT COUNT(*) FROM param_arancel WHERE codigo_pais = ? AND codigo_arancelario = ?",
                Integer.class, pais, hs);
        if (existe != null && existe > 0) {
            jdbc.update("""
                UPDATE param_arancel SET descripcion_partida = ?, tasa_arancel = ?, restringido = ?
                WHERE codigo_pais = ? AND codigo_arancelario = ?
            """, desc, req.tasaArancel(), req.restringido(), pais, hs);
        } else {
            jdbc.update("""
                INSERT INTO param_arancel (codigo_pais, codigo_arancelario, descripcion_partida, tasa_arancel, restringido)
                VALUES (?, ?, ?, ?, ?)
            """, pais, hs, desc, req.tasaArancel(), req.restringido());
        }
        auditoria.registrar(sesion.idSujeto(), sesion.identificador(), "CONFIGURACION_ARANCEL_HS",
                "PARAM_ARANCEL", null, "EXITOSO", "Arancel " + pais + "/" + hs + " tasa=" + req.tasaArancel() + " restringido=" + req.restringido());
        return ResponseEntity.ok(Map.of("mensaje", "Partida arancelaria HS " + hs + " para " + pais + " guardada y auditada."));
    }

    public record GuardarOperadorReq(String codigoOperador, String nombre, BigDecimal tarifaBaseUsd, BigDecimal tarifaKgUsd, int diasEstimados, boolean activo) {}

    @PostMapping("/api/parametros/operadores")
    @Transactional
    public ResponseEntity<?> guardarOperadorLogistico(@RequestBody GuardarOperadorReq req, HttpServletRequest httpReq) {
        var sesion = (ServicioJwtRs256.SesionToken) httpReq.getAttribute(FiltroSeguridadRbac.ATTR_SESION);
        if (req.codigoOperador() == null || req.codigoOperador().isBlank()
                || req.nombre() == null || req.nombre().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El código y nombre del operador logístico son obligatorios."));
        }
        if (req.tarifaBaseUsd() == null || req.tarifaBaseUsd().compareTo(BigDecimal.ZERO) <= 0 || req.diasEstimados() <= 0) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La tarifa base y los días estimados deben ser mayores a cero."));
        }
        String cod = req.codigoOperador().trim().toUpperCase();
        BigDecimal tarifaKg = (req.tarifaKgUsd() != null && req.tarifaKgUsd().compareTo(BigDecimal.ZERO) > 0)
                ? req.tarifaKgUsd()
                : new BigDecimal("8.50");
        String endpoint = "https://api." + cod.toLowerCase().replace("_", "-") + ".intl/v1/shipments";
        Integer existe = jdbc.queryForObject("SELECT COUNT(*) FROM param_operador_logistico WHERE codigo = ?", Integer.class, cod);
        if (existe != null && existe > 0) {
            jdbc.update("""
                UPDATE param_operador_logistico SET nombre = ?, tarifa_base_usd = ?, tarifa_kg_usd = ?, dias_transito_estimados = ?, activo = ?
                WHERE codigo = ?
            """, req.nombre().trim(), req.tarifaBaseUsd(), tarifaKg, req.diasEstimados(), req.activo(), cod);
        } else {
            jdbc.update("""
                INSERT INTO param_operador_logistico (codigo, nombre, tarifa_base_usd, tarifa_kg_usd, dias_transito_estimados, endpoint_api, activo)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, cod, req.nombre().trim(), req.tarifaBaseUsd(), tarifaKg, req.diasEstimados(), endpoint, req.activo());
        }
        auditoria.registrar(sesion.idSujeto(), sesion.identificador(), "CONFIGURACION_OPERADOR_LOGISTICO",
                "PARAM_OPERADOR_LOGISTICO", null, "EXITOSO", "Operador " + cod + " tarifa=" + req.tarifaBaseUsd() + " USD");
        return ResponseEntity.ok(Map.of("mensaje", "Operador logístico '" + cod + "' actualizado sin recompilar (RNF09)."));
    }

    public record GuardarIdiomaReq(String codigoIdioma, String nombre, boolean habilitado) {}

    @PostMapping("/api/parametros/idiomas")
    @Transactional
    public ResponseEntity<?> guardarIdioma(@RequestBody GuardarIdiomaReq req, HttpServletRequest httpReq) {
        var sesion = (ServicioJwtRs256.SesionToken) httpReq.getAttribute(FiltroSeguridadRbac.ATTR_SESION);
        if (req.codigoIdioma() == null || req.codigoIdioma().isBlank()
                || req.nombre() == null || req.nombre().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El código ISO y el nombre del idioma son obligatorios."));
        }
        String cod = req.codigoIdioma().trim().toUpperCase();
        Integer existe = jdbc.queryForObject("SELECT COUNT(*) FROM param_idioma WHERE codigo_idioma = ?", Integer.class, cod);
        if (existe != null && existe > 0) {
            jdbc.update("UPDATE param_idioma SET nombre = ?, habilitado = ? WHERE codigo_idioma = ?",
                    req.nombre().trim(), req.habilitado(), cod);
        } else {
            jdbc.update("INSERT INTO param_idioma (codigo_idioma, nombre, es_defecto, habilitado) VALUES (?, ?, FALSE, ?)",
                    cod, req.nombre().trim(), req.habilitado());
        }
        auditoria.registrar(sesion.idSujeto(), sesion.identificador(), "CONFIGURACION_IDIOMA_PORTAL",
                "PARAM_IDIOMA", null, "EXITOSO", "Idioma " + cod + " habilitado=" + req.habilitado());
        return ResponseEntity.ok(Map.of("mensaje", "Idioma '" + cod + "' guardado en parámetros operativos."));
    }

    public record GuardarPaisReq(
            String codigoPais,
            String nombre,
            String monedaLocal,
            String idiomaDefecto,
            BigDecimal tasaIva,
            BigDecimal tarifaZonaUsdKg,
            String categoriasRestringidas,
            boolean habilitado
    ) {}

    @PostMapping("/api/parametros/paises")
    @Transactional
    public ResponseEntity<?> guardarOActualizarPais(@RequestBody GuardarPaisReq req, HttpServletRequest httpReq) {
        var sesion = (ServicioJwtRs256.SesionToken) httpReq.getAttribute(FiltroSeguridadRbac.ATTR_SESION);
        if (req.codigoPais() == null || req.codigoPais().isBlank()
                || req.nombre() == null || req.nombre().isBlank()
                || req.monedaLocal() == null || req.monedaLocal().isBlank()
                || req.idiomaDefecto() == null || req.idiomaDefecto().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "Código ISO, nombre, moneda local e idioma por defecto son obligatorios."));
        }
        if (req.tasaIva() == null || req.tasaIva().compareTo(BigDecimal.ZERO) < 0 || req.tasaIva().compareTo(BigDecimal.ONE) > 0) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "CU13 3a: La tasa de IVA debe estar entre 0.00 y 1.00."));
        }
        if (req.tarifaZonaUsdKg() == null || req.tarifaZonaUsdKg().compareTo(BigDecimal.ZERO) <= 0) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La tarifa por kg de zona debe ser mayor a cero."));
        }
        String mon = req.monedaLocal().trim().toUpperCase();
        String idm = req.idiomaDefecto().trim().toUpperCase();
        Integer monOk = jdbc.queryForObject("SELECT COUNT(*) FROM param_moneda WHERE codigo_moneda = ?", Integer.class, mon);
        if (monOk == null || monOk == 0) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La moneda local '" + mon + "' no existe; regístrela primero en Monedas y Tasas."));
        }
        Integer idmOk = jdbc.queryForObject("SELECT COUNT(*) FROM param_idioma WHERE codigo_idioma = ?", Integer.class, idm);
        if (idmOk == null || idmOk == 0) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El idioma por defecto '" + idm + "' no existe; regístrelo primero en Operadores e Idiomas."));
        }
        String cod = req.codigoPais().trim().toUpperCase();
        Integer existe = jdbc.queryForObject("SELECT COUNT(*) FROM param_pais WHERE codigo_pais = ?", Integer.class, cod);
        if (existe != null && existe > 0) {
            jdbc.update("""
                UPDATE param_pais
                SET nombre = ?, moneda_local = ?, idioma_defecto = ?, tasa_iva = ?,
                    tarifa_zona_usd_kg = ?, categorias_restringidas = ?, habilitado = ?
                WHERE codigo_pais = ?
            """, req.nombre().trim(), req.monedaLocal().toUpperCase(), req.idiomaDefecto().toUpperCase(),
                    req.tasaIva(), req.tarifaZonaUsdKg(),
                    req.categoriasRestringidas() != null ? req.categoriasRestringidas() : "",
                    req.habilitado(), cod);
        } else {
            jdbc.update("""
                INSERT INTO param_pais (codigo_pais, nombre, moneda_local, idioma_defecto, tasa_iva, tarifa_zona_usd_kg, categorias_restringidas, habilitado)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, cod, req.nombre().trim(), req.monedaLocal().toUpperCase(), req.idiomaDefecto().toUpperCase(),
                    req.tasaIva(), req.tarifaZonaUsdKg(),
                    req.categoriasRestringidas() != null ? req.categoriasRestringidas() : "",
                    req.habilitado());
        }

        auditoria.registrar(sesion.idSujeto(), sesion.identificador(), "CONFIGURACION_PAIS_PARAMETRICO",
                "PARAM_PAIS", null, "EXITOSO", "País " + cod + " actualizado (IVA=" + req.tasaIva() + ", habilitado=" + req.habilitado() + ")");
        return ResponseEntity.ok(Map.of("mensaje", "Parámetro de país '" + cod + "' guardado y auditado sin recompilar (RNF09)."));
    }

    public record GuardarMonedaReq(String codigoMoneda, String nombre, String simbolo, BigDecimal tasaRespectoUsd, boolean habilitada) {}

    @PostMapping("/api/parametros/monedas")
    @Transactional
    public ResponseEntity<?> guardarMonedaYTasa(@RequestBody GuardarMonedaReq req, HttpServletRequest httpReq) {
        var sesion = (ServicioJwtRs256.SesionToken) httpReq.getAttribute(FiltroSeguridadRbac.ATTR_SESION);
        if (req.codigoMoneda() == null || req.codigoMoneda().isBlank()
                || req.nombre() == null || req.nombre().isBlank()
                || req.simbolo() == null || req.simbolo().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El código ISO, nombre y símbolo de la divisa son obligatorios."));
        }
        if (req.tasaRespectoUsd() == null || req.tasaRespectoUsd().compareTo(BigDecimal.ZERO) <= 0) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La tasa de cambio debe ser mayor a cero."));
        }
        String cod = req.codigoMoneda().trim().toUpperCase();
        Integer existe = jdbc.queryForObject("SELECT COUNT(*) FROM param_moneda WHERE codigo_moneda = ?", Integer.class, cod);
        if (existe != null && existe > 0) {
            jdbc.update("UPDATE param_moneda SET nombre = ?, simbolo = ?, habilitada = ? WHERE codigo_moneda = ?",
                    req.nombre().trim(), req.simbolo().trim(), req.habilitada(), cod);
        } else {
            jdbc.update("INSERT INTO param_moneda (codigo_moneda, nombre, simbolo, es_base, habilitada) VALUES (?, ?, ?, FALSE, ?)",
                    cod, req.nombre().trim(), req.simbolo().trim(), req.habilitada());
        }
        jdbc.update("INSERT INTO tipo_cambio (moneda_origen, moneda_destino, tasa) VALUES ('USD', ?, ?)",
                cod, req.tasaRespectoUsd());

        // Recalcular precio_producto para mantener coherencia inmediata en el catálogo (RN02)
        var prods = jdbc.queryForList("SELECT id_producto, precio_base_usd FROM producto");
        for (var p : prods) {
            int idProd = ((Number) p.get("id_producto")).intValue();
            BigDecimal baseUsd = (BigDecimal) p.get("precio_base_usd");
            BigDecimal convertido = CalculadorDominio.convertirDesdeUsd(baseUsd, req.tasaRespectoUsd());
            jdbc.update("DELETE FROM precio_producto WHERE id_producto = ? AND moneda = ?", idProd, cod);
            jdbc.update("INSERT INTO precio_producto (id_producto, moneda, valor) VALUES (?, ?, ?)",
                    idProd, cod, convertido);
        }

        auditoria.registrar(sesion.idSujeto(), sesion.identificador(), "CONFIGURACION_MONEDA_TASA",
                "PARAM_MONEDA", null, "EXITOSO", "Divisa " + cod + " configurada con tasa " + req.tasaRespectoUsd());
        return ResponseEntity.ok(Map.of("mensaje", "Divisa " + cod + " y su tipo de cambio actualizados."));
    }
}
