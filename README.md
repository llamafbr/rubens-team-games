# Ruben’S Team Games
Web estática del estudio. Abre index.html en un navegador o sube todos los archivos a un repositorio público llamado rubens-team-games. En Settings > Pages, selecciona Deploy from a branch, main y /(root). El catálogo se edita en games.js. Las capturas enlazan a las páginas de origen; si no están disponibles se muestra el nombre del juego. Los ports comunitarios conservan sus créditos y no se presentan como juegos originales del estudio. La publicación y el funcionamiento de los recursos remotos deben comprobarse tras el despliegue.


## Descargas de Después del Timbre (edición de escritorio)

La ficha del estudio incluye los ejecutables **Beta 3.16.0**: Windows `.exe` portátil, Linux/Steam Deck `.AppImage`, macOS universal `.dmg` y la edición de navegador. Todos proceden del repositorio `llamafbr/elmore-despues-del-timbre`. La campaña web continúa en Beta 3.15.3.

## Publicación independiente en OVHcloud

Los cambios de esta carpeta están preparados para publicarse también en **rubensteamgames.es**, pero actualizar este repositorio **no equivale a actualizar el hosting OVHcloud** cuando no exista una sincronización configurada. El workflow manual `.github/workflows/deploy-ovh.yml` usa FTPS seguro, no borra archivos existentes y **solo se ejecuta cuando el titular configure** en GitHub Secrets: `OVH_FTP_HOST`, `OVH_FTP_USER` y `OVH_FTP_PASSWORD`, además de la variable `OVH_WEB_ROOT` con la carpeta raíz exacta del sitio, consultada en OVHcloud > Alojamiento Web > Mis sitios. No se incluyen credenciales en el repositorio.

Antes de utilizarlo es preciso confirmar qué aplicación sirve realmente el dominio (y si existe `index.php`, que tiene prioridad sobre `index.html`); no sustituir una web OVH existente sin revisar el contenido de su raíz.

## Escapa del BoyBerry

El catálogo incluye la versión 2.0.1 con ficha, portada y página dedicada bajo `/escapa-del-boyberry/`. El juego web se sirve desde GitHub Pages del repositorio `r1b2d1n2-glitch/escapa-del-boyberry` y las descargas oficiales proceden de su Release v2.0.1. Las capturas son de `site/media/` del repositorio original. La nueva ruta está en sitemap.xml y en el workflow OVH, que requiere configurar credenciales FTPS.
