# Bingo de monstruos

App sencilla (PWA) para jugar al bingo de figuras del cole con niños que aún no saben leer.
Sustituye a la bolsa de figuras recortadas: 36 monstruos (6 formas × 6 colores).

- **Mitad izquierda**: se toca el bombo, un carrusel gira (unos 3,5 s) y se para en una figura que no ha salido.
- **Mitad derecha**: todas las figuras del bombo; las que van saliendo se tachan. Arriba, cuántas han salido y cuántas quedan.
- **Reiniciar**: mantener pulsado el botón de la flecha 1,5 s (para que los niños no lo borren sin querer).
- **Sonido**: botón del altavoz para quitarlo o ponerlo.
- Pensada para tablet en horizontal; se instala desde Chrome («Añadir a pantalla de inicio») y funciona sin conexión.

## Seguridad y privacidad
- Web estática sin servidor, sin cuentas y sin datos personales. No hace peticiones a ningún otro sitio.
- La partida se guarda solo en el dispositivo (`localStorage`) y se valida al cargarla.
- Política de seguridad de contenido estricta (`default-src 'none'`, solo scripts y estilos propios, sin `eval`), `no-referrer`.
- El azar usa `crypto.getRandomValues` sin sesgo.
- El repositorio no contiene claves ni rutas privadas.

## Ficheros
`index.html`, `estilos.css`, `app.js` (lógica), `monstruos.js` (dibujo de las figuras en SVG), `sw.js` (sin conexión), `manifest.webmanifest`, `iconos/`.
Al cambiar algo: subir `?v=N` en `index.html` y `VERSION` en `sw.js`.

## App para Android TV (`android-tv/`)
Envoltorio WebView que abre la web en modo tele (`?tv=1`): **OK** saca figura, las **flechas** van al sonido y a reiniciar (mantener OK 1,5 s), **Atrás** sale.
Solo puede abrir `https://clbrs.github.io/bingo-monstruos/`. Se compila sin Gradle con `construir.py` (SDK build-tools 35, JDK 17);
el almacén de firma se crea fuera del repositorio y no se sube nunca.
