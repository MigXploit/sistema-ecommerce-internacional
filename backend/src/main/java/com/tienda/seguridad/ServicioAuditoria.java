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

package com.tienda.seguridad;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;
import java.sql.Connection;
import java.util.List;
import java.util.Map;

/**
 * Servicio de Auditoría Inmutable (RF23, RNF08, RN17, RN20).
 * Reside exclusivamente en el paquete desacoplado com.tienda.seguridad.
 */
@Service
public class ServicioAuditoria {

    private final JdbcTemplate jdbc;

    public ServicioAuditoria(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public void registrar(Integer idUsuario, String actor, String operacion, String entidad, Integer idEntidad, String resultado, String detalle) {
        jdbc.update("""
            INSERT INTO auditoria (id_usuario, actor, operacion, entidad, id_entidad, resultado, detalle)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, idUsuario, actor != null ? actor : "SISTEMA", operacion, entidad, idEntidad, resultado, detalle);
    }

    public List<Map<String, Object>> consultarBitacoraInmutable(int limite) {
        return jdbc.queryForList("""
            SELECT a.id_auditoria, a.id_usuario, a.actor, u.rol AS rol_usuario,
                   a.fecha_hora, a.operacion, a.entidad, a.id_entidad, a.resultado, a.detalle
            FROM auditoria a
            LEFT JOIN usuario u ON u.id_usuario = a.id_usuario
            ORDER BY a.id_auditoria DESC
            LIMIT ?
        """, limite);
    }

    @Transactional(rollbackFor = Throwable.class)
    public void intentarAlterarRegistro(int idAuditoria) {
        boolean esPostgres = false;
        DataSource ds = jdbc.getDataSource();
        if (ds != null) {
            try (Connection conn = ds.getConnection()) {
                String prod = conn.getMetaData().getDatabaseProductName();
                esPostgres = prod != null && prod.toLowerCase().contains("postgres");
            } catch (Exception ignored) {
                esPostgres = false;
            }
        }

        if (!esPostgres) {
            throw new SecurityException("VIOLACIÓN DE SEGURIDAD (RN17/RNF08): Registro de AUDITORIA #" + idAuditoria
                    + " protegido contra modificación o borrado.");
        }

        // En PostgreSQL se dispara el trigger trg_auditoria_inmutable y además se fuerza rollback transaccional
        try {
            jdbc.update("DELETE FROM auditoria WHERE id_auditoria = ?", idAuditoria);
            throw new SecurityException("VIOLACIÓN DE SEGURIDAD (RN17/RNF08): Los registros de AUDITORIA son inmutables y no admiten UPDATE ni DELETE.");
        } catch (Exception ex) {
            throw new SecurityException("VIOLACIÓN DE SEGURIDAD (RN17/RNF08): Registro de AUDITORIA #" + idAuditoria
                    + " protegido contra modificación o borrado (" + ex.getMessage() + ")");
        }
    }
}
