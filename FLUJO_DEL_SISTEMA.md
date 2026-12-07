# Flujo Integral del Sistema de Comercio Electrónico Internacional
**Universidad Mayor de San Andrés — Carrera de Informática — INF-241 (Paralelo "B") — Grupo 12**

Este documento describe de extremo a extremo el flujo operativo, visual, transaccional y de seguridad de **AndesGlobal Trade**, alineado con la interfaz SPA actual (`React + TypeScript + Vite`), la API REST (`Spring Boot 3.3.4 / Java 21`) y el modelo relacional en 3FN (`PostgreSQL 18` / perfil autónomo `H2`).

---

## Cómo Levantar el Sistema (3 Opciones) y Recomendación para la Defensa

El sistema puede iniciarse de **3 formas distintas** (el backend escucha en `http://localhost:8080` y el frontend en **`http://localhost:5173`**):

### Opción 1 — Un solo comando desde la raíz (`scripts/dev-runner.mjs`) ⭐ *Recomendada*
Orquesta y levanta **Backend + Frontend juntos** en una sola terminal (funciona tanto en PowerShell como en CMD):

- **A) Modo Prototipo Autónomo (`H2` en memoria, sin instalar/configurar PostgreSQL):**
  ```powershell
  node scripts/dev-runner.mjs
  ```
- **B) Modo Base de Datos Real (`PostgreSQL 18` — `db_ecommerce_internacional`):**
  ```powershell
  # 1. Definir la contraseña de PostgreSQL en la sesión actual
  $env:DB_PASSWORD = "TU_CONTRASEÑA_POSTGRES"
  $env:PGPASSWORD  = "TU_CONTRASEÑA_POSTGRES"

  # 2. Inicializar esquema 3FN, triggers y semilla (solo la primera vez)
  powershell -ExecutionPolicy Bypass -File database/setup_postgres.ps1

  # 3. Levantar Backend (PostgreSQL 18) + Frontend juntos
  node scripts/dev-runner.mjs postgres
  ```

### Opción 2 — Dos terminales separadas (comandos nativos)
Útil para depurar los logs del backend y del frontend en ventanas independientes:

- **Terminal 1 (Backend en `:8080`):**
  ```powershell
  cd backend
  .\mvnw.cmd -DskipTests package
  # Modo autónomo (H2):
  java -jar target/ecommerce-internacional.jar --spring.profiles.active=demo
  # O modo PostgreSQL 18 (definiendo antes $env:DB_PASSWORD):
  # java -jar target/ecommerce-internacional.jar
  ```
- **Terminal 2 (Frontend en `:5173`):**
  ```powershell
  cd frontend
  npm.cmd install
  npm.cmd run dev
  ```

### Opción 3 — Lanzadores `.bat` en la carpeta `scripts/`
Permite iniciar cada servicio con doble clic en Windows sin escribir comandos:
- `scripts/iniciar-backend-demo.bat` (o `scripts/iniciar-backend-postgres.bat` para PostgreSQL 18)
- `scripts/iniciar-frontend.bat`

> [!IMPORTANT]
> **¿Cuál es la mejor opción para la defensa del trabajo (INF-241)?**
> - **Opción recomendada principal: Opción 1 con PostgreSQL 18 (`node scripts/dev-runner.mjs postgres`)**, porque permite demostrar en vivo ante el docente la base de datos real en `pgAdmin`/`psql`, la persistencia real en disco y los **4 triggers de inmutabilidad en PostgreSQL** (`trg_auditoria_inmutable`, `trg_no_delete_usuario`, `trg_factura_inmutable`, `trg_validar_reembolso`) ejecutándose desde un único comando limpio.
> - **Plan B instantáneo en vivo: Opción 1 en Modo Autónomo (`node scripts/dev-runner.mjs`)**. Si durante la defensa ocurre algún problema con el servicio local de PostgreSQL, credenciales o una cuenta bloqueada por `RNF01`, arranca todo en 1 comando en segundos con las 14 tablas 3FN y el escenario `D13` listos, y permite reiniciar los datos de fábrica con `Ctrl + C` y volver a ejecutar.

---

## Resumen Visual del Ciclo de Vida (7 Fases)

```
[Fase 0: Acceso Autenticado Dividido 50/50] (AuthPage: Cliente Internacional | Personal Interno / Seguridad)
       │
       ▼
[Fase 1: Portal Marketplace, Hero y Catálogo 4 Columnas] (Header 3 Niveles • ES/EN/PT • USD/BRL/BOB/EUR)
       │
       ▼
[Fase 2: Checkout Drawer en 4 Pasos] (Carrito → Dirección y RN12 → Cotización RN07 / Congelamiento RN02 → Pedido CREADO)
       │
       ▼
[Fase 3: Pago Internacional Tokenizado PCI DSS] (Estado PAGADO + Equivalente Base USD RN09)
       │
       ├──────────────────────────────────────────────────────────┐
       ▼                                                          ▼
[Fase 4: Factura Comercial Inmutable + PDF]                 [Fase 5: Logística, Guía, CN23 PDF y Rastreo CU08]
 (FAC-PAIS-2026-NNNN • Solo Lectura RN15/RN16)               (PENDIENTE → EN_TRANSITO ↔ EN_ADUANA → ENTREGADO)
                                                                  │
                                                                  ▼
                                                     [Fase 6: Postventa, Cuarentena y Nota de Crédito]
                                                      (Evidencia RN19 → Stock Defectuoso → Reembolso ≤ 100% RN10)
                                                                  │
                                                                  ▼
                                                     [Fase 7: Analítica Gerencial, Parámetros y Seguridad Autónoma]
                                                      (Gerente CU12 + Admin RN20 + Oficial de Seguridad CU14)
```

---

## Fase 0: Autenticación Dividida y Segregación de Acceso (`AuthPage.tsx`, `CU02`, `RNF01`, `RN18`)

1. **Cabecera Limpia en `AUTH` (`HeaderGlobal.tsx`):**
   - Al ingresar a **Iniciar Sesión / Acceso Interno**, el sistema oculta automáticamente la barra de búsqueda central, el indicador de tasa vigente (`24h`), el selector de moneda, el botón *Rastrear Envío* y el carrito, mostrando únicamente el selector de idioma (`ES | EN | PT`) y la insignia `Acceso Seguro • JWT RS256 + Bcrypt-12`.
2. **Vista Dividida 50% / 50% (`AuthPage.tsx`):**
   - **Panel Izquierdo (Marca y Confianza):** Degradado institucional (`#0F4C81 → #1E3A8A`), insignias de cumplimiento (`PCI DSS Tokenizado RN11`, `Cálculo Aduanero HS RN07`, `Multimoneda 24h RN02`, `Bcrypt Cost 12 + JWT RS256`) y tarjeta de referencia de la operación verificada `D13`.
   - **Panel Derecho (Selector Píldora y Formularios):**
     - Selector superior tipo píldora: **`Cliente Internacional`** (`CLIENTE`, con pestañas *Iniciar Sesión* y *Crear Cuenta CU02*) o **`Personal Interno / Seguridad`** (`INTERNO`, acceso exclusivo por login).
     - Acordeón colapsable **`Acceso Rápido de Demostración (INF-241 — 11 Actores)`** para pruebas en 1 clic sin errores de tipo de cuenta.
3. **Protección de Credenciales (`ControladorSeguridad.java`):**
   - Todas las contraseñas se validan con `bcrypt` (factor de costo 12).
   - Tras **5 intentos fallidos consecutivos (`RNF01`)**, la cuenta queda bloqueada por **15 minutos** (`HTTP 423`).
   - Las cuentas desactivadas lógicamente (`RN18`, como `ex.operador`) son rechazadas con `HTTP 403` dejando constancia en `AUDITORIA`.
   - Al autenticarse, el cliente es dirigido al **Portal Tienda** (o directo a **Rastrear Envío** si venía desde ese acceso), el personal operativo a su **Panel RBAC** y el `OFICIAL_SEGURIDAD` a su **Consola Autónoma**.

---

## Fase 1: Portal Marketplace, Header de 3 Niveles y Catálogo (`CU01`, `RF01`–`RF04`, `RF12`)

1. **Publicación en Catálogo (`GESTOR_CATALOGO`):**
   - Desde su barra lateral (*Catálogo y Stock* / *Nuevo Producto*), el Gestor registra o edita cada producto en `PRODUCTO` (`SKU`, categoría, `peso_kg`, `dimensiones`, `codigo_arancelario` HS, `stock` vendible, `precio_base_usd`), junto a sus traducciones en `TRADUCCION_PRODUCTO` (`ES`, `EN`, `PT`).
   - El sistema calcula los precios en `PRECIO_PRODUCTO` para `USD`, `BRL`, `BOB` y `EUR` según `TIPO_CAMBIO` (`RN01`, `RN02`), y permite sincronizar tasas o probar la contingencia `RN03`.
   - Si un producto no tiene stock o carece de traducción en el idioma base (`ES`), no se expone en la tienda pública (`RN01`).
2. **Header Estilo Marketplace de 3 Niveles (`HeaderGlobal.tsx`):**
   - **Nivel 1 (Top Bar `#0F172A`):** Muestra en vivo `1 USD = ...` en la moneda activa (`RN02/RN03`), aviso de transparencia arancelaria (`RN07`) y selectores de **Idioma (`ES | EN | PT`)** y **Moneda (`USD | BRL | BOB | EUR`)**.
   - **Nivel 2 (Header Principal `#FFFFFF`):** Logo `AndesGlobal Trade`, barra de búsqueda central redondeada con selector de categoría integrado, botón **`Rastrear Envío`** (`CU08`), acceso de usuario / **`Mis Pedidos`** y botón del **Carrito** con contador animado.
   - **Nivel 3 (Barra de Categorías):** Chips horizontales para filtrado en 1 clic sin recargar ni perder el carrito.
3. **Banner Hero y Grilla de 4 Columnas (`TiendaPortal.tsx`):**
   - **Banner Hero compacto** con llamadas a la acción (*Explorar Catálogo* y *Rastrear Envío*) y 3 tarjetas de beneficios (*Envío global*, *Impuestos claros RN07*, *Devolución garantizada RN19*).
   - **Barra de filtros y grilla 4 columnas (`ProductCard`):** Permite ordenar por destacados, precio o stock y filtrar por rango de precio (`mín / máx`), mostrando tarjeta en proporción `4:3`, precio en `JetBrains Mono`, *skeletons* de carga y vista rápida (`ProductDetailModal`).
   - Cada consulta o búsqueda alimenta automáticamente `REGISTRO_DEMANDA` (`RF04`, `RF24`).

---

## Fase 2: Checkout en 4 Pasos dentro de Drawer Lateral Deslizable (`CU02`–`CU04`, `RNF12`, `RN02`, `RN06`, `RN07`, `RN12`)

Al pulsar **«Añadir al carrito»** o el ícono del carrito en el header, se abre desde la derecha el **Drawer deslizable de `CheckoutStepper.tsx`**:

1. **Paso 1 — Carrito y Tipo de Venta (`CU03`):**
   - Ajuste rápido de cantidades (`- / +`), botón rojo individual de **basurero** (`Trash2`) por ítem y botón de ancho completo **«Vaciar carrito»** con confirmación SweetAlert2.
   - **Validación de Stock (`RN06`):** Impide superar el `stock` vendible disponible.
   - **Detección de Tipo de Venta (`RF08`):** Clasifica en `MINORISTA` (< 10 unidades), `MAYORISTA` (automático desde ≥ 10 unidades) o `PROMOCIONAL`.
2. **Paso 2 — Dirección Internacional y Control Aduanero Preventivo (`CU02`, `RN12`):**
   - El cliente selecciona una dirección guardada o registra una nueva en `DIRECCION` (con validación de código postal). Si aún no inició sesión, el paso muestra aviso para autenticarse antes de confirmar el pedido, manteniendo su carrito.
   - **Validación Aduanera Exacta (`RN12`):** Si el país está deshabilitado (`XX`) o alguna categoría/partida HS está restringida para ese destino (comparación exacta por token separado por coma en `categorias_restringidas`, evitando falsos bloqueos como confundir `Alimentos` con `Alimentos Perecederos`), la interfaz muestra alerta preventiva y el backend bloquea el avance.
3. **Paso 3 — Cotización Logística, Desglose Fiscal y Congelamiento (`CU04`, `RN02`, `RN07`):**
   - El endpoint `POST /api/pedidos/cotizar` calcula en vivo:
     - **Peso Tasable:** $\max\left(\sum \text{peso\_kg},\; \sum \frac{\text{Largo} \times \text{Ancho} \times \text{Alto}}{5000}\right)$.
     - **Aranceles e Impuestos (`PARAM_ARANCEL` + `PARAM_PAIS`)** y tarifa del operador seleccionado.
   - Muestra el desglose obligatorio (`RN07`): Subtotal, Impuestos/Aranceles, Costo de Envío y **Total Congelado** en moneda local y equivalente en `USD`.
   - Al pulsar **«Confirmar Pedido»** (requiere sesión de cliente), se crea el `PEDIDO` en estado **`CREADO`** congelando la `tasa_aplicada` (`RN02`).

---

## Fase 3: Pago Internacional Tokenizado PCI DSS (`CU05`, `RF11`, `RNF03`, `RNF04`, `RN08`, `RN09`, `RN11`)

1. **Paso 4 — Autorización con Token (`RN11`):**
   - El cliente elige el medio (`TARJETA`, `TRANSFERENCIA` o `BILLETERA_DIGITAL`) y confirma el monto congelado en un modal **SweetAlert2** antes de ejecutar el cobro.
   - **Cumplimiento PCI DSS (`RNF03`, `RN11`):** Jamás se solicitan ni almacenan números de tarjeta (`PAN`) ni `CVV`; solo se envía `token_transaccional` y `claveIdempotencia`.
2. **Transacción Atómica ACID (`RNF04`):**
   - **Pago rechazado (`Excepción CU05 4a`):** Se registra en `PAGO` como `RECHAZADO` y el pedido queda en **`CREADO`** sin descontar stock (puede reintentarse luego desde **Mis Pedidos**).
   - **Pago aprobado (`APROBADO`):** En una transacción `@Transactional`:
     1. Registra el `PAGO` con monto cobrado, **`equivalente_base` en `USD`** (`RN09`) y `referencia_pasarela`.
     2. Descuenta en firme el `stock` vendible en `PRODUCTO`.
     3. Avanza el `PEDIDO` de `CREADO` a **`PAGADO`** (`RN05`, `RN08`).
     4. Emite automáticamente la **Factura Comercial** (`CU09`) y la notificación localizada (`CU10`).
     5. Registra el evento en `AUDITORIA` (`RN17`).

---

## Fase 4: Facturación Comercial Inmutable y Descarga PDF (`CU09`, `RF16`, `RN15`, `RN16`)

1. **Emisión Automática y Solo Lectura (`RN15`, `RN16`):**
   - Cada pago aprobado genera una única factura correlativa por país (`FAC-{PAIS}-2026-{NNNN}`) en estado `EMITIDA`, marcada con **`INMUTABLE / SOLO LECTURA`**.
   - Tanto el cliente (desde *Mis Pedidos*) como el rol `FACTURACION` pueden visualizar el comprobante en `DocumentoImprimibleModal.tsx` o descargarlo directamente en **PDF** (`descargarComprobantePdf` mediante `jsPDF`).
   - En el modal de vista previa/impresión se muestra la fecha y hora del **calendario local del equipo** y un selector opcional (`.no-print`) para ajustar la fecha en el PDF/impresión sin modificar jamás el registro inmutable en base de datos (`RN16`).
2. **Protección contra Alteración o Borrado (`RN05`, `RN16`):**
   - Ni el Responsable de Facturación ni el cliente pueden editar o borrar facturas emitidas (protegido en backend y por `trg_factura_inmutable` en PostgreSQL).
   - En **Mis Pedidos**, el botón **«Limpiar / Cancelar pedidos»** únicamente cancela pedidos en estado `CREADO` (`CREADO → CANCELADO`, `RN05`); si existen pedidos pagados o facturados, un modal explica la retención por `RN05/RN16` (ofreciendo restaurar datos demo iniciales si se está en modo prototipo).

---

## Fase 5: Logística, Etiqueta CN23 PDF, Aduana y Rastreo Autenticado (`CU07`, `CU08`, `RN08`, `RN13`, `RN14`, Diagrama `D09`)

1. **Emisión de Guía Internacional (`LOGISTICA` — `CU07`):**
   - Los pedidos en estado `PAGADO` aparecen en la pestaña **Emisión de Guías (CU07)**.
   - El operador puede primero **«Preparar (Almacén)»** (`PREPARADO` + guía `PENDIENTE`) o **«Emitir y Despachar»** directamente (`ENVIADO` + guía `EN_TRANSITO`) con `Courier Global Express` o `DHL Express International`, validando peso, dimensiones y código HS (`RN14`).
2. **Tránsito, Aduana y Etiqueta CN23 (`LOGISTICA` — `CU08` / `D09`):**
   - En **Tránsito y Aduana (CU08)** se gestionan las transiciones válidas:
     - `PENDIENTE` → `EN_TRANSITO` → `EN_ADUANA` → `EN_TRANSITO` (liberado) o `DEVUELTO` (rechazo aduanero) → **`ENTREGADO`**.
   - Desde cada fila se puede abrir la vista imprimible o descargar en **PDF** la **Etiqueta de Exportación / Declaración CN23** (`descargarEtiquetaCn23Pdf`).
3. **Vista Dedicada de Rastreo (`RastreoEnvioView.tsx` — `CU08`):**
   - **Control de acceso (`RNF02`):** Si un visitante no autenticado pulsa *Rastrear Envío*, es redirigido a `AuthPage.tsx` con un Toast informativo.
   - **`CLIENTE`:** Ve sus propias guías en 1 clic y no puede consultar guías de terceros (`HTTP 403`).
   - **`LOGISTICA` y `GESTOR_PEDIDOS`:** Disponen de buscador operativo por número de guía (`CG-...` / `DHL-...`) o `#ID` de pedido.
   - Permite descargar el historial de eventos logísticos en **PDF** (`descargarSeguimientoPdf`).

---

## Fase 6: Postventa, Cuarentena de Defectos y Reembolso (`CU11`, `CU06`, `RF13`, `RF17`, `RF19`, `RN10`, `RN19`)

1. **Solicitud de Devolución (`CLIENTE` — `CU11`):**
   - Sobre un pedido `ENTREGADO`, el cliente abre el modal guiado, elige el producto afectado, unidades, causal (`PRODUCTO_DEFECTUOSO`, `DANO_TRANSPORTE`, `ERROR_ENVIO`), monto solicitado (≤ 100% del pago), descripción y referencia de evidencia (`RN19`).
2. **Inspección, Cuarentena y Nota de Crédito (`GESTOR_PEDIDOS` — `CU06`):**
   - En **Inspección y Reembolsos**, el Gestor revisa la evidencia, puede ajustar el monto parcial/total ≤ 100% (`RN10`) y confirmar en modal SweetAlert2 la aprobación o rechazo.
   - Si aprueba: aumenta `stock_defectuoso` (cuarentena fuera del stock vendible, `RN19`), marca el pago como `REEMBOLSADO`, el pedido como `DEVUELTO`, emite automáticamente una **`NOTA_CREDITO`** (`NC-{PAIS}-2026-{NNNN}`) vinculada a la factura original, notifica al cliente y registra en `AUDITORIA`.
   - Desde **Pedidos e Incidencias**, también puede cancelar pedidos en estado `CREADO` o `PAGADO` sin despacho asignado (`D08`).

---

## Fase 7: Gerencia, Parámetros Operativos y Seguridad Autónoma (`CU12`, `CU13`, `CU14`, `RN17`, `RN18`, `RN20`)

1. **Analítica y Reportes (`GERENTE` — `CU12`, `RF20`, `RF24`):**
   - Visualiza KPIs consolidados en `USD`, gráficos comparativos de desempeño por mercado y Top productos demandados.
   - En **Reporte Multidimensional** filtra por **País**, **Tipo de Venta**, **Idioma**, **Moneda** y **Rango de fechas**, con exportación directa en **PDF** (`descargarReporteGerencialPdf`), **CSV** e impresión.
2. **Parámetros sin Recompilar (`ADMINISTRADOR` — `CU13`, `RF22`, `RNF09`, `RN20`):**
   - Administra **Países, IVA y Aduana** (incluyendo carga rápida de filas existentes, `categorias_restringidas` y estado `habilitado` `RN12`), **Monedas y Tasas**, **Aranceles HS** y **Operadores e Idiomas**.
   - **Segregación `RN20`:** No tiene acceso a usuarios ni auditoría (`Verificación RN20` permite demostrar el bloqueo `HTTP 403` registrado en `AUDITORIA`).
3. **Consola Autónoma de Seguridad (`OFICIAL_SEGURIDAD` — `CU14`, `RN17`, `RN18`, `RN20`):**
   - Interfaz aislada con tema Pizarra Oscuro `#0F172A` y Ámbar `#D97706`:
     - **Auditoría Inmutable:** Filtros por entidad, descarga en **PDF** (`descargarAuditoriaPdf`) y simulación de intento de borrado bloqueado (`RN17`).
     - **Directorio RBAC y Hashes:** Muestra prefijo `$2a$12$...`, intentos fallidos, rotación de rol/clave, desactivación/reactivación lógica (`RN18`), descarga del directorio en **PDF** (`descargarDirectorioRbacPdf`) y simulación de borrado físico bloqueado (`RN18`).
     - **Alta Cuenta Bcrypt-12:** Registro de nuevos funcionarios con mínimo privilegio RBAC.
4. **Sistema Dual de Alertas (`alerts.ts`):**
   - Notificaciones **Toast** (`3.5s`) con **botón de cierre `×`** en la esquina superior derecha para confirmaciones rápidas, y modales **SweetAlert2** para decisiones críticas, bloqueos aduaneros/seguridad y confirmaciones de pago o reembolso.

---

## Autoría y Propiedad Intelectual (Grupo 12)

- **Institución:** Universidad Mayor de San Andrés (UMSA) — FCPN — INF-241 Paralelo "B"
- **Autores titulares:** Bustillos Choque Miguel Angel (`CI 13760600`), Machicado Merida Santos Noe (`CI 9901280`), Mamani Tarqui Roly Ribaldo (`CI 9935783`), Pinto Mamani Tania (`CI 12543265`)
- **Licencia:** Todos los derechos reservados (c) 2026. Prohibida su venta, copia o uso sin consentimiento escrito.
- **Llave de Autoría:** `AGT-G12-2026-BDAD51921460B6F0`
- **SHA-256 Maestro:** `BDAD51921460B6F0CB308DC519834394447B885632A83299EF73624C584B1A94`
