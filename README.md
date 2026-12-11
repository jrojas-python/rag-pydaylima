# Arquitectura Backend Resiliente en Python para Sistemas RAG en Producción

Material oficial de la charla presentada en **PyDay Lima 2026** (Aula Magna UTEC · 11 de diciembre de 2026) por **Jesus Rojas**.

🌐 **Documentación y presentación en vivo (GitHub Pages):**
👉 **[https://jrojas-python.github.io/rag-pydaylima/](https://jrojas-python.github.io/rag-pydaylima/)**

---

## ¿Qué encontrarás aquí?

1. **Presentación interactiva (HTML):** [Ver presentación online](https://jrojas-python.github.io/rag-pydaylima/presentacion/index.html) (16 láminas, animaciones paso a paso, modo claro con `T`, grilla con `G`).
2. **Descargas directas:**
   - [Guía detallada en PDF](downloads/guia-rag-pydaylima.pdf) — profundiza en qué es RAG, cada paso de la ingesta (carga, parsing, chunking, embeddings, base de datos vectorial e indexación HNSW), inferencia, arquitectura productiva, Advanced RAG y Agentic RAG + MCP.
   - [Presentación en PDF](downloads/presentacion-rag-pydaylima.pdf) — las 16 láminas en su estado final.
   - [Presentación offline (ZIP)](downloads/presentacion-rag-pydaylima-offline.zip) — descomprime y abre `index.html` sin conexión a internet.
3. **Diagrama de arquitectura RAG productiva:** [assets/diagrams/slide-14.png](assets/diagrams/slide-14.png) y la evolución paso a paso en `assets/diagrams/`.

---

## Estructura del repositorio

```text
rag-pydaylima/
├── index.html                  # Sitio de documentación (GitHub Pages)
├── css/                        # Estilos (mismos tokens y fuentes que la presentación)
├── js/                         # Tema claro/oscuro, progreso de lectura y resaltado Python
├── presentacion/               # Presentación viva completa (16 láminas)
├── assets/
│   ├── diagrams/               # Capturas PNG de los diagramas y láminas
│   ├── img/                    # Foto del ponente y código QR
│   ├── bg/                     # Fondos de la presentación
│   └── fonts/                  # Plus Jakarta Sans & JetBrains Mono
├── downloads/
│   ├── guia-rag-pydaylima.pdf
│   ├── presentacion-rag-pydaylima.pdf
│   └── presentacion-rag-pydaylima-offline.zip
└── scripts/
    └── build_assets.py         # Script reproducible para regenerar capturas, PDFs, ZIP y QR
```

---

## Regenerar PDFs, capturas y ZIP

```bash
pip install playwright pillow
python scripts/build_assets.py
```

## Contacto

- **Jesus Rojas** — *Senior Python Backend Developer & AI Engineer*
- LinkedIn: [/in/jesus-rojas-python/](https://www.linkedin.com/in/jesus-rojas-python/)
