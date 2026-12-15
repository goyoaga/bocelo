# DRV-02 · PRD y arquitectura v0.1
Estado: especificación de implementación propuesta, lista para revisión del propietario. No equivale a software probado.

## Producto
Usuario principal: profesional que explica conceptos en reuniones. Flujo: favorito → editor listo → dibujo → descarga PNG → compartir por chat/correo. Sin landing, onboarding, cuenta, publicidad, pago, colaboración remota, IA, Mermaid, APIs externas ni backend. Una pizarra activa local; no gestor de proyectos. Mantener herramientas nativas de Excalidraw y evitar duplicar controles.

## Requisitos
| ID | Requisito | Aceptación |
| --- | --- | --- |
| F01 | Editor a pantalla completa | Abrir URL sin pasos previos; lienzo infinito, zoom y desplazamiento |
| F02 | Dibujo | Selección, rectángulo, elipse, rombo, flecha, línea, texto, dibujo libre, borrador, colores, agrupación, deshacer/rehacer y atajos nativos |
| F03 | Imágenes | Importar PNG/JPEG locales, editar y exportar sin subirlas |
| F04 | Biblioteca | 30 iconos incorporados, insertables y reutilizables sin red; conservar biblioteca del usuario |
| F05 | Persistencia | Restaurar elementos, imágenes y preferencias al recargar; aviso si falla almacenamiento; nueva pizarra con confirmación si hay contenido |
| F06 | Compartir | PNG como acción primaria; SVG y .excalidraw editable disponibles; importar .excalidraw; copiar al portapapeles si compatible |
| F07 | Accesibilidad | Claro/oscuro, teclado, foco visible, controles etiquetados; desktop prioritario, móvil funcional |
| F08 | Privacidad | Ninguna transmisión de contenido; sin analítica ni fuentes/CDN remotos; sin enlaces de colaboración ni biblioteca remota |

## Arquitectura
React + TypeScript + Vite; paquete @excalidraw/excalidraw como componente, no fork ni motor propio. CSS semántico ligero sin añadir framework UI salvo necesidad demostrada. Seleccionar versiones compatibles estables mediante peerDependencies y fijar lockfile; no afirmar versiones sin prueba. Consultar documentación oficial de la versión elegida para API pública, initialData, libraryItems, onChange, exportToBlob/exportToSvg, serialización e importación; no depender de internals. Utilizar controles nativos donde existan. Almacenamiento IndexedDB con esquema versionado, autosave con debounce de 500 ms propuesto y flush cuando proceda; incluir archivos binarios y elementos, no almacenar estado transitorio. Restaurar antes de montar editor; manejar cuotas, corrupción y migración sin borrar silenciosamente. Recursos, fuentes y traducciones empaquetados con el build; verificar red real. Sin service worker en MVP para evitar caché obsoleta. GitHub Pages base /drawvoco/, build dist, rutas relativas. CI en dev y main (lint/typecheck/test/build), publicación solo main tras revisión, Pages Actions con permisos mínimos. URL prevista https://goyoaga.github.io/drawvoco/; no publicada.

## Estructura propuesta
- src/app: shell, editor y menú mínimo.
- src/library: catálogo, biblioteca .excalidrawlib versionada, inicialización idempotente.
- src/storage: IndexedDB, migración, autosave y recuperación.
- src/export: adaptadores de exportación/importación cuando no baste UI nativa.
- src/styles y public/assets: tokens, marca, fuentes locales.
- tests: unitarios y e2e; .github/workflows: CI y Pages.
- README, LICENSE, THIRD_PARTY_NOTICES, docs/PRD.md y AGENTS.md.

## Design System
Referencia: https://app.notion.com/p/425d3131e819812480a8ce24e00c9aa1 . Mantener la interfaz familiar de Excalidraw, con firma discreta «by bytehive lab», logo oficial desde biblioteca de assets y favicon propio; no crear cabecera que reduzca el lienzo. Azul noche #060A23, amarillo #F9B80E como identidad matriz; acento de herramienta por validar (cian candidato). Tokens de superficie, texto, borde y foco; system-ui o Inter local. Contraste WCAG AA objetivo para controles; no cambiar colores elegidos por el usuario en dibujos. Menú de exportación sencillo; créditos y enlace de marca en Acerca de, no distraer. Idioma inicial según navegador (ES/EN) con opción nativa si disponible.

## Biblioteca propuesta (30)
Cinco categorías de seis elementos: infraestructura (servidor, base de datos, nube, almacenamiento, red, seguridad); aplicaciones (web, móvil, internet, API, código, terminal); datos (hoja de cálculo, BI, métricas, proceso, filtro, ETL); comunicación (usuario, equipo, correo, chat, empresa, agente IA como símbolo); gestión (calendario, tareas, validación, alerta, carpeta, configuración). Usar geometría nativa editable de Excalidraw preferentemente; Lucide como referencia/origen vectorial si conversión comprobada y licencias ISC/MIT preservadas. No usar logos comerciales ni imágenes remotas. Un icono = grupo editable, nombre en ES/EN, identificador estable; verificar 30 únicos, insertar/duplicar/reescalar/exportar cada uno. Inicializar solo una vez o fusionar por ID para no duplicar ni borrar bibliotecas personalizadas. La selección final se revisará en DRV-04.

## QA y rendimiento
Objetivos propuestos, no mediciones: editor interactivo en ≤3 s en escritorio de referencia, conexión 10 Mbps y caché fría; medir 3 ejecuciones y registrar entorno/mediana. Fluidez con 200 elementos y 10 imágenes de prueba razonables; registrar tamaño y latencia. Playwright Chromium/Edge y Firefox; Safari si disponible, móvil táctil. Probar carga inicial y recarga, dibujo, undo/redo, biblioteca sin red externa, exportación PNG/SVG/editable y reimportación con imágenes, pérdida de cuota, cancelación de borrado, claro/oscuro, teclado. Verificar tráfico de red desde carga hasta exportación, solo recursos propios; sin datos corporativos reales en fixtures, logs o repo. GitHub Pages aloja código público y puede registrar solicitudes de alojamiento, no prometer anonimato ni ausencia de registros. Uso corporativo sujeto a políticas internas. Guardado local no es backup; advertir al usuario al exportar. No publicar hasta revisión de licencias, seguridad y QA. GoatCounter evaluado y excluido por requisito sin APIs externas; no crear sitio ni instalar script.

## Plan y dependencias
DRV-03: editor, tema y herramientas; validar build local. DRV-04: biblioteca offline 30 iconos; depende del editor. DRV-05: persistencia y exportación con imágenes; depende de editor. DRV-06: QA, licencias, red y Pages; depende de anteriores. DRV-07: Topics manuales. No fechas ni costes de infraestructura comprometidos. Licencia MIT prevista para código propio; preservar copyright MIT de Excalidraw y licencias de fuentes/iconos. Fuentes: https://github.com/excalidraw/excalidraw ; https://docs.excalidraw.com/ ; https://github.com/lucide-icons/lucide/blob/main/LICENSE ; https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site .

## Instrucción para Codex
Trabaja en goyoaga/drawvoco, rama dev. Lee README y esta especificación. Comprueba git status y dependencias, no sobrescribas trabajo ajeno. Implementa por DRV-03 → DRV-04 → DRV-05, con commits pequeños y pruebas reproducibles. Conserva UI nativa y elimina opciones que requieran servicios remotos. No añadas backend, login, APIs, IA, analítica, CDN ni funcionalidades fuera de alcance. No hagas merge a main ni despliegues sin autorización. Documenta instalación, npm scripts, versiones y pruebas realmente ejecutadas, limitaciones y resultados de red; entrega diff y SHA. Si API pública no cubre una necesidad, documenta alternativa mínima antes de ampliar alcance. Usa solo datos ficticios. Al finalizar cada fase informa resultados y pendientes para actualizar Notion.