# naninimarcos.github.io

Sitio personal de **Marcos Nanini**, economista especializado en regulación y tarifas energéticas.
Publicado con GitHub Pages en <https://naninimarcos.github.io/>.

## Páginas

| Archivo | Qué es |
| --- | --- |
| `index.html` | Sitio principal, por vistas: `#inicio` (con el cubo), `#experiencia`, `#tesis` (presentación con gráficos), `#proyectos`, `#servicios`, `#laboratorio` y `#contacto`. |
| `cv/marcos-nanini-cv.pdf` | CV en PDF (botón «Ver CV»). |
| `aprende.html` | Material educativo de energía y regulación. |
| `mapa-cba.html` | Mapa de las cooperativas eléctricas de Córdoba. |
| `GD.html` | Guía de Generación Distribuida en Córdoba. |
| `inversiones.html`, `inversiones-portal.html` | Invertir en Córdoba (observatorio personal, en prueba). |
| `energiaelectricacorrientes.html` | Ficha del régimen eléctrico y tarifario de Corrientes. |
| `404.html` | Página para links rotos. |

## Estructura

```
css/site.css       estilos del sitio principal
js/site.js         vistas, idioma ES/EN, cubo 3D, presentación de la tesis y gráficos (SVG, sin librerías)
css/style.css, js/main.js   estilos y comportamiento de aprende.html y 404.html
img/               foto, íconos (icons.svg), vista previa para redes y capturas de proyectos
img/logos/         logos de las instituciones (ersep.png, adhoc.png, hins.png, outlier.png)
```

Para cambiar un logo basta con dejar el archivo en `img/logos/` con ese nombre: mientras falte, la página muestra un espacio marcado como «logo pendiente».

## Idiomas

El HTML está escrito en español con la traducción al lado, en pares
`<span data-l="es">…</span><span data-l="en" hidden>…</span>`. Se elige con **ES/EN** arriba
o con `?lang=en` en la dirección (por ejemplo, <https://naninimarcos.github.io/?lang=en>).

## Cómo trabajar

Cada cambio va en una rama con su pull request, para revisarlo antes de que se publique en `main`.
Para ver el sitio en tu computadora: `python3 -m http.server` en esta carpeta y abrir <http://localhost:8000>.
