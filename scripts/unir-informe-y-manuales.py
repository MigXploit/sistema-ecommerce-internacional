import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path
from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parent.parent
INFORME_PDF = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "sistema_electronico.pdf"
MANUALES_DIR = ROOT / "manuales de usuario"
SALIDA_PDF = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "Informe_y_Manuales_Completo_Grupo12.pdf"

CATALOGO_MANUALES = [
    ("00_Mapa_General_de_Roles.pdf", "00 Mapa", "Mapa General de Roles del Sistema", "Todos"),
    ("01_Manual_Oficial_de_Seguridad.pdf", "01 Seguridad", "Oficial de Seguridad (CU14)", "seguridad"),
    ("02_Manual_Administrador_de_Parametros.pdf", "02 Admin", "Administrador de Parámetros (CU13)", "admin.parametros"),
    ("03_Manual_Gestor_de_Catalogo.pdf", "03 Catálogo", "Gestor de Catálogo (CU01)", "catalogo"),
    ("04_Manual_Gestor_de_Pedidos.pdf", "04 Pedidos", "Gestor de Pedidos (CU06/CU11)", "pedidos"),
    ("05_Manual_Responsable_de_Logistica.pdf", "05 Logística", "Responsable de Logística (CU07/CU08)", "logistica"),
    ("06_Manual_Responsable_de_Facturacion.pdf", "06 Facturación", "Responsable de Facturación (CU09)", "facturacion"),
    ("07_Manual_Gerente_General.pdf", "07 Gerente", "Gerente General (CU12)", "gerencia"),
    ("08_Manual_Cliente_Internacional.pdf", "08 Cliente", "Cliente Internacional (Portal Tienda)", "carla.santos@email.br"),
]


def detectar_fin_informe_base(reader: PdfReader) -> int:
    """Detecta si el PDF base termina con páginas fallidas de \\includepdf y retorna cuántas páginas válidas conservar."""
    total = len(reader.pages)
    inicio_busqueda = total // 2
    anexo_roto_desde = None
    tiene_error_includepdf = False

    for i in range(inicio_busqueda, total):
        texto = reader.pages[i].extract_text() or ""
        if "width=!,height=!" in texto:
            tiene_error_includepdf = True
            if anexo_roto_desde is None:
                anexo_roto_desde = i
        if "Anexo: Manuales de Usuario por Rol" in texto and anexo_roto_desde is None:
            anexo_roto_desde = i

    if tiene_error_includepdf and anexo_roto_desde is not None:
        return anexo_roto_desde
    return total


def main() -> None:
    if not INFORME_PDF.exists():
        raise FileNotFoundError(f"No se encontró el informe base: {INFORME_PDF}")

    informe_reader = PdfReader(str(INFORME_PDF))
    total_origen = len(informe_reader.pages)
    base_pages = detectar_fin_informe_base(informe_reader)
    if base_pages < total_origen:
        print(
            f"Aviso: se descartaron páginas {base_pages + 1}..{total_origen} de {INFORME_PDF.name} "
            f"por anexo \\includepdf incompleto."
        )
    anexo_page = base_pages + 1

    items = []
    cursor = anexo_page + 1
    for archivo, pestana, titulo, login in CATALOGO_MANUALES:
        ruta = MANUALES_DIR / archivo
        if not ruta.exists():
            raise FileNotFoundError(f"No se encontró el manual: {ruta}")
        pags = len(PdfReader(str(ruta)).pages)
        items.append({
            "archivo": archivo,
            "pestana": pestana,
            "titulo": titulo,
            "login": login,
            "paginas": pags,
            "inicio": cursor,
            "fin": cursor + pags - 1,
        })
        cursor += pags

    total_pages = cursor - 1

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        cfg_path = tmp / "anexo_cfg.json"
        portada_pdf = tmp / "anexo_portada.pdf"
        cfg_path.write_text(
            json.dumps(
                {
                    "basePages": base_pages,
                    "anexoPage": anexo_page,
                    "totalPages": total_pages,
                    "outputPath": str(portada_pdf),
                    "items": items,
                },
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )

        subprocess.run(
            ["node", str(ROOT / "scripts" / "generar-portada-anexo.mjs"), str(cfg_path)],
            check=True,
        )

        writer = PdfWriter()
        writer.append(str(INFORME_PDF), pages=(0, base_pages))
        writer.add_outline_item(title="Informe Técnico INF-241", page_number=0)

        writer.append(str(portada_pdf))
        anexo_parent = writer.add_outline_item(
            title="Anexo: Manuales de Usuario y Guía de Pestañas",
            page_number=base_pages,
        )

        for it in items:
            ruta = MANUALES_DIR / it["archivo"]
            writer.append(str(ruta))
            writer.add_outline_item(
                title=f"{it['pestana']} — {it['titulo']}",
                page_number=it["inicio"] - 1,
                parent=anexo_parent,
            )

        with open(SALIDA_PDF, "wb") as f:
            writer.write(f)

    print(f"PDF combinado generado: {SALIDA_PDF}")
    print(f"Informe base: págs. 1 - {base_pages} ({base_pages} págs.)")
    print(f"Portada Anexo / Guía de Pestañas: pág. {anexo_page}")
    for it in items:
        rango = f"pág. {it['inicio']}" if it["inicio"] == it["fin"] else f"págs. {it['inicio']} - {it['fin']}"
        print(f"  {it['pestana']:14s} | {it['titulo']:40s} | {rango}")
    print(f"Total combinado: {total_pages} páginas ({math.ceil(total_pages / 2)} hojas a doble cara)")


if __name__ == "__main__":
    main()
