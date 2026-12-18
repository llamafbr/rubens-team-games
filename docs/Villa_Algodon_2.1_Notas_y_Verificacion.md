# Villa Algodón 2.1 — Cotton & Co.: libertad creativa

Fecha: 18 de diciembre de 2026. Estudio: Rubén’S Team Games.

## Qué cambia

El modo de trabajar como interiorista pasa de 16 encargos con habitaciones cuadradas y restricciones de presupuesto a un estudio con 36 vecinos iniciales, 16 distribuciones reales y encargos adicionales que el jugador puede seguir generando. Los proyectos tienen guardados independientes, se pueden alternar y siguen disponibles después de entregarlos.

### Casas variadas y ampliables

Hay estudios, apartamentos alargados, cabañas, áticos, lofts, casas en L, viviendas con patio en U, casas familiares, villas y dúplex. Los planos iniciales van desde 7 × 6 hasta 24 × 20 metros. Incluyen varias zonas, separaciones interiores y pasos de puerta reales. Los huecos de los patios no cuentan como suelo disponible.

La herramienta **Casa y distribución** permite escoger la distribución y ajustar ancho y fondo de forma independiente, entre 6 y 48 metros. Se pueden añadir plantas, sin el anterior cupo de cuatro. Si un cambio deja muebles fuera del plano, el juego pide recolocarlos antes de aceptar esa reducción.

Las casas antiguas conservan su distribución y sus objetos para evitar que una actualización los borre o desplace. Para ampliarlas o aplicar un plano nuevo, abre su proyecto y entra en **Casa y distribución**.

### Libertad para decorar

- Eliminado el límite artificial de cantidad de muebles del guardado y la importación.
- Materiales incluidos: el coste de los muebles no bloquea la entrega.
- Colección completa desde el inicio: 1.661 fichas de catálogo, incluidas variantes y colecciones.
- Las cinco ideas del cliente orientan la valoración; se puede entregar una interpretación propia con al menos un objeto dentro de la vivienda.
- Colocación libre o asistida, con cuadrícula desactivable y pasos de 0,1, 0,25 o 0,5 metros.
- Búsqueda, filtros por habitación y colección, varias casas en curso, portafolio y visitas posteriores a las entregas.
- Volver a entregar una casa terminada no genera un segundo pago.

No se impone un número máximo de muebles. La memoria, el rendimiento del equipo y el almacenamiento disponible del navegador siguen siendo los límites físicos reales.

### Muebles rehechos

Se han reconstruido las 17 familias con formas específicas para camas, sofás, mesas, sillas, armarios, cocinas, baños, lámparas, electrodomésticos, plantas y accesorios. Se han eliminado las tres pasadas de adornos genéricos que añadían esferas y formas parecidas a huevos en posiciones fijas.

Los estampados se aplican al material sin agregar piezas flotantes. Se han corregido las clasificaciones de suelo, pared, techo y sobremesa, las alturas de apoyo, un subtipo de lavadora asociado a un microondas, superficies que podían parpadear y animaciones que agrandaban piezas pequeñas. Los identificadores del catálogo permanecen para conservar las referencias de las partidas.

### Guardado y rendimiento

El guardado compacto almacena cada planta una sola vez. La carga sigue admitiendo las partidas anteriores y restaura las referencias de la planta activa. Desde **Copia de mi estudio → Exportar estudio completo** se pueden guardar el contrato, el progreso y todas las casas de la agencia en un JSON. La importación conserva una copia anterior y revierte los cambios si una escritura falla.

Si el navegador no puede guardar por falta de espacio, el juego no muestra un mensaje de éxito ni permite abandonar silenciosamente la casa desde los controles de la agencia. La exportación del estudio incluye también la casa actual en memoria.

Mover y girar un mueble reutiliza su modelo. Cambiar su apariencia reconstruye ese objeto. Los materiales y geometrías comunes se comparten; las previsualizaciones y los estampados particulares se liberan cuando dejan de utilizarse. Los tablones del suelo se agrupan en instancias.

## Cómo utilizar la actualización

1. Abre Villa Algodón 2.1 y entra en tu estudio Cotton & Co.
2. Elige un vecino del tablón o genera un nuevo encargo.
3. Usa **Casa y distribución** para escoger o ampliar el espacio.
4. Decora con toda la colección y configura **Colocación libre y cuadrícula** como prefieras.
5. Guarda, entrega o vuelve al proyecto más tarde desde el tablón y el portafolio.

Al cambiar de navegador o de dispositivo, exporta el estudio en el navegador de origen e importa el JSON en el de destino. El HTML descargable incluye el juego y sus recursos integrados; necesita un navegador con WebGL 2 para renderizar el 3D.

## Verificación realizada

Build final SHA-256: `4143d77a5781d43e6c9080ee749e5a86d2683e005464b162ee679f6edd972b19`.

- **26/26 comprobaciones de lógica y guardado**: 20 de juego y 6 de almacenamiento.
- Entrega de una vivienda con **850 objetos** cuyo coste supera el antiguo presupuesto.
- Validación de importación con **801 objetos**, colocación libre con **901 objetos**, conservación de proyectos independientes y ausencia de pagos duplicados.
- Ciclo de guardado y recuperación con **2.304 objetos**, plantas activas e inactivas y una zona no activa: conserva identificadores, posición, giro, color, estampado, encendido, altura y objeto de apoyo.
- La muestra de guardado pasó de **657.759 a 339.757 bytes**, aproximadamente un 48 % menos; no es una promesa de igual ahorro en todas las partidas.
- **2.380 combinaciones** de familia, subtipo y variante construidas con las clases reales de Three.js: geometría finita, alturas coherentes y cero errores detectados por esas comprobaciones.
- Prueba de reutilización con **300 modelos y 100 movimientos/giro**: cero reconstrucciones de modelos durante esos cambios, sin liberar materiales compartidos.
- Suelo de 24 × 20: 370 tablones agrupados en cinco conjuntos de instancias y 11 objetos de dibujo para el suelo completo.
- Interfaz de oficina y editor revisada en escritorio y en un marco de 390 × 844. La prueba utiliza el HTML y CSS reales con el render 3D desactivado y señalizado.

### Límite de esta verificación

El navegador remoto de pruebas no ofrece WebGL 2. Por ello, no se ha verificado una partida completa renderizada en GPU ni se han medido FPS. Las comprobaciones de modelos, colisiones y reutilización se ejecutaron con las clases reales de Three.js en CPU; la inspección de la interfaz no sustituye una prueba visual de la partida en un equipo con WebGL 2.
