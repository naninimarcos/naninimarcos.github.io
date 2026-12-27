# naninimarcos.github.io

Portfolio personal de **Marcos Nanini**, economista (UNC): regulación, tarifas eléctricas y datos.
Publicado con GitHub Pages en <https://naninimarcos.github.io/>.

## Páginas

| Archivo | Qué es |
| --- | --- |
| `index.html` | Portfolio: inicio, sobre mí, trayectoria, proyectos, tesis, habilidades, CV y contacto. Links directos: `/#cv`, `/#tesis`, `/#proyectos`, `/#contacto`. |
| `tesis.html` | Presentación completa de la tesis (diapositivas; link directo a cada una con `#diapositiva-N`). |
| `aprende.html` | Material educativo de energía y regulación, filminas y cuestionario. |
| `wacc.html` | Simulador de WACC con gráfico de sensibilidad y CAPM. |
| `mapa-cba.html` | Mapa Eléctrico Argentina (cooperativas de Córdoba, capas WMS de Nación). |
| `GD.html` | Guía de Generación Distribuida en Córdoba. |
| `inversiones.html`, `inversiones-portal.html` | Invertir en Córdoba (observatorio personal, en prueba). |
| `energiaelectricacorrientes.html` | Ficha del régimen eléctrico y tarifario de Corrientes. |
| `404.html` | Página para links rotos. |

## Estructura

```
css/style.css      estilos compartidos (tema oscuro y claro)
js/main.js         idioma ES/EN, tema, menú del celular, links directos
img/               foto, íconos (icons.svg), vista previa para redes (og-image.png) y capturas de proyectos
robots.txt, sitemap.xml
```

## Idiomas

El HTML está escrito en español. La traducción al inglés va al lado, en pares
`<span data-l="es">…</span><span data-l="en" hidden>…</span>`, y se elige con el botón **EN/ES**
o con `?lang=en` en la dirección (por ejemplo, <https://naninimarcos.github.io/?lang=en> para mandar a alguien de afuera).

## Cómo trabajar

Cada cambio va en una rama con su pull request, para revisarlo antes de que se publique en `main`.
Para ver el sitio en tu computadora: `python3 -m http.server` en esta carpeta y abrir <http://localhost:8000>.
