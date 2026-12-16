# SEÑOR 00 — Beyond the Code

Experiencia interactiva de Badis Dadoush. Los diez capítulos presentan el universo del Señor 00, sus gestos y los proyectos a los que da acceso. El análisis visual de las ocho referencias está en [REFERENCIAS.md](REFERENCIAS.md).

## Ver la entrega

Descomprime el ZIP completo. Para conocer al personaje de inmediato, abre **Senor00.mp4**. Para inspeccionarlo desde cualquier ángulo, abre la web y elige **Menú → Modo director**.

El archivo `index.html` de la raíz contiene la aplicación compilada con las fuentes, el motor gráfico y los datos integrados. Puedes abrirlo en un navegador de escritorio reciente. Si el navegador restringe los archivos locales, ejecuta desde la carpeta descomprimida lo siguiente y visita `http://127.0.0.1:8000/`.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

El navegador necesita JavaScript y WebGL 2 para la experiencia completa. Si falta WebGL, aparece una vista identificada como estática que conserva la navegación, los textos y las demos 2D. Prueba en Chrome o Edge actualizado con aceleración de gráficos. El teléfono puede requerir que se sirva la web mediante HTTP o HTTPS.

| Archivo | Contenido |
|---|---|
| `Senor00.glb` | Personaje a escala, 70 876 triángulos, 15 materiales y 17 clips de animación. Sin mobiliario. |
| `Senor00-Estudio.blend` | Escena editable de Blender con el personaje, sillón, teclado, iluminación de estudio, fondo y cinco cámaras. |
| `Senor00.png` | Retrato de estudio renderizado con Cycles, 1344 × 1680. |
| `Senor00-Vistas.png` | Frente, tres cuartos, perfil y espalda a idéntica escala ortográfica, 2400 × 1350. |
| `Senor00-Saludo.png` | Captura vertical de cuerpo entero en modo director, 1080 × 1920. |
| `Senor00.mp4` | Pieza de 10 s con cuatro planos renderizados en Three.js y música original. 768 × 960, 24 fps, H.264 y AAC estéreo. |
| `index.html` y `portada.jpg` | Aplicación preparada para alojamiento estático y portada para redes. |
| `proyecto/` | Código fuente de la aplicación, configuración, dependencias bloqueadas, licencias y herramientas de producción. |

## Controles

- **Narración**. Usa la rueda, desliza el dedo o pulsa las flechas. Inicio y Fin saltan al primer y último capítulo. Selecciona el número inferior para saltar a otra escena. Avanza tras el capítulo 10 para ver los poscréditos.
- **Menú**. Pulsa M o abre el menú superior. Cambia de idioma con ES o EN. El sonido comienza apagado. El botón de pantalla completa aparece en los equipos compatibles.
- **Tráiler**. Recorre diez capítulos y los poscréditos en una línea temporal de 55 s. Permite pausar, arrastrar el control de tiempo y reiniciar. Puedes grabarlo desde el navegador. El MP4 incluido es un montaje independiente sobre el personaje.
- **Director**. Selecciona una animación. Arrastra para orbitar, usa la rueda para acercarte y elige una vista de cámara. Las flechas permiten girar y acercar. Ajusta la iluminación, pausa y guarda una captura sin interfaz en horizontal, vertical o cuadrado. «Cuatro vistas» genera una lámina neutra. Para encuadrar al personaje sentado, elige Cámara → Sentado.
- **Museo**. Muévete con WASD, arrastra para girar la cámara, corre con Mayús y salta con Espacio. Acércate a un expositor y pulsa E. En pantallas táctiles hay botones equivalentes. Esc permite salir de los modos y cerrar ventanas.
- **Proyectos**. Hay una demo independiente de EREBO con flechas o WASD, comparación de perfiles ficticios, selector de color, juego de reflejos de diez segundos y simulación de reciclaje. Las fichas técnicas identifican el estado y las tecnologías de cada propuesta.
- **Terminal**. Pulsa T y escribe `help`. Los comandos operan sobre una lista cerrada de acciones de la web. `00` permite visitar los poscréditos y `matrix` activa un efecto temporal. Hay seis secretos. El progreso, el idioma y la resolución quedan en el almacenamiento local del navegador cuando está disponible.
- **Ajustes**. Elige resolución automática, baja, media, alta o ultra. La preferencia del sistema para reducir movimiento se aplica a la narración. Con esta opción, cada capítulo presenta un encuadre fijo. Los modos animados siguen disponibles al seleccionarlos.

## Modelo y animación

El ZIP de referencias aporta dibujos, vistas de diseño y poses. La anatomía se ha reconstruido con perfiles superelípticos, superficies paramétricas y piezas articuladas. El casco presenta un cristal curvo, auriculares, diadema y glifos blancos `<00>` modelados por separado. La luz distingue sarga, satén, camisa, seda violeta, piel y superficies rígidas. Se tomó la ficha principal como base de las proporciones. La escala exacta de los elementos que no se ven en las imágenes es interpretativa.

La jerarquía se anima con rotaciones locales, interpolación de cuaterniones y cinemática inversa de dos segmentos para manos y pies. Los dedos tienen flexión independiente. En la web, el visor se apaga, cambia de intensidad y parpadea, y la cabeza sigue el puntero. El GLB conserva las curvas de transformación de los grupos. La opacidad, los cambios de emisión, la interacción con el puntero y el mobiliario dependen del reproductor.

Clips en orden de exportación, desde el índice 0 al 16

```text
Quietud · Reflexión · Teclado · Análisis · Marcha · Carrera · Saludo
Sorpresa · Orgullo · Celebración · Frustración · Flotar · Reposo
Sentado · Diálogo · Captura · Salto
```

Marcha y carrera son ciclos en el sitio. El motor mueve el grupo raíz para el desplazamiento por el museo. Son piezas rígidas jerárquicas. En flexiones extremas se pueden apreciar juntas o intersecciones. Una futura versión con malla continua y pesos por vértice mejoraría los pliegues y los contactos de las manos.

### Blender

Abre `Senor00-Estudio.blend` en Blender 4.3 o posterior. El archivo se guarda en el fotograma 24 de la vista de cámara. Pulsa Espacio para reproducir, 0 del teclado numérico para alternar cámara y F12 para renderizar. El montaje dura 415 fotogramas a 24 fps.

| Fotogramas | Plano |
|---|---|
| 1–96 | Reflexión |
| 97–168 | Teclado |
| 169–222 | Marcha |
| 223–295 | Saludo |
| 296–415 | Quietud y giro de cámara |

En el editor de animación no lineal, cada nodo animado conserva los clips originales silenciados y la pista activa `00 · Secuencia`. Para editar un gesto, duplica el archivo, selecciona el grupo de articulaciones y edita las acciones correspondientes. La visibilidad del mobiliario tiene sus propias claves. Para importar solo el personaje usa el GLB. Los materiales de Blender tienen ajustes específicos de relieve, brillo y luces.

## Desarrollo de la web

Usa Node 22.12 o posterior y npm. Desde la raíz descomprimida ejecuta los siguientes comandos.

```sh
cd proyecto
npm ci
npm test
npm run dev
```

Visita la URL que imprime Vite. El archivo `proyecto/index.html` es la entrada de desarrollo y depende de Vite. `npm test` comprueba el GLB de la carpeta superior con el validador de Khronos. También acepta `npm test -- ruta/al/modelo.glb`. El validador comprueba estructura y clips, sin evaluar la calidad visual de los movimientos.

```sh
npm run build
npm run preview
```

La compilación deja en `dist/` una página autónoma y la portada. Las fuentes se integran en el HTML. Las licencias de Three.js y de las tipografías quedan en `licencias/`.

| Módulo de `src/` | Responsabilidad |
|---|---|
| `character.js`, `geo.js`, `furniture.js` | Anatomía, materiales, geometría, ensamblado y objetos de estudio. |
| `motion.js`, `export.js` | Poses, transiciones, solución de articulaciones y horneado de clips para GLB. |
| `light.js`, `studio.js` | Entorno de reflexión, luces, visor, mobiliario, partículas y cámara. |
| `engine.js`, `world.js` | Planos, movimiento, colisiones sencillas y creación diferida de los entornos. |
| `sheet.js` | Renderizado ortográfico y descarga de la lámina. |
| `content.js` | Datos, idiomas, proyectos y enlaces. |
| `main.js`, `style.css` | Interfaz, navegación, lector de comandos, asistente y estados de interacción. |
| `play.js`, `audio.js` | Demos independientes y síntesis de sonido mediante Web Audio. |

### Sustituir el modelo y cambiar las escenas

1. Coloca el nuevo GLB en `public/`. Utiliza eje Y hacia arriba, mirada hacia +Z, pies en el origen y altura de referencia cercana a 1,9 unidades. Conserva una raíz independiente para locomoción y un grupo para el visor.
2. En la inicialización de `studio.js` carga el recurso con `GLTFLoader.loadAsync` antes del primer plano. Adapta `engine` e `init` para esperar la carga. Si falla, conserva la fábrica procedural `character()`.
3. Devuelve al estudio los campos `root`, `head`, `word` y `m.leds`. Para los clips importados implementa la firma de `performer(rig)` usando `AnimationMixer`, un mapa de los nombres anteriores y fundidos cruzados de aproximadamente 0,4 s. Usa `mixer.update(dt)` para reproducción y `setTime` para saltos. Evita aplicar dos veces el movimiento raíz.
4. Si el nuevo personaje conserva las articulaciones y las longitudes del actual, también puedes mapear `hips`, `torso` y `sides` para reutilizar la cinemática procedural. Actualiza la fábrica de figuras de los espejos en `world.js` y la vista ortográfica en `sheet.js`. Para esqueletos con piel usa `SkeletonUtils.clone`.
5. Comprueba los planos de cuerpo entero, las manos respecto al teclado, el giro del cuello y la vista en móvil. Ajusta `shots` en `engine.js` y los tamaños de las piezas de `furniture.js` si cambia la escala. El archivo `export.html` servido por Vite permite regenerar el GLB procedural. Sustituir el GLB de la raíz por sí solo no cambia el modelo web.

### Actualizar el portafolio

En `content.js` edita `person.links` con URL HTTPS y una dirección `mailto:` para el correo. Las entradas vacías se ocultan. Añade objetos a `projects` con `ch`, `name`, `status`, `flow`, `tech`, `goal` y `url`. Los textos bilingües son pares en español e inglés. El índice de capítulo empieza en 0. Cada objeto crea una ficha. Para incorporar una demo nueva, asigna `act` e implementa esa acción en `play.js` con limpieza al cerrar. Para añadir un expositor actualiza `spots` y sus rótulos en `world.js` y la asignación de `use()` en `main.js`.

### Publicación

Solo se necesita alojamiento estático. Para GitHub Pages publica el contenido de `dist/` como artefacto de Pages. Para Netlify o Vercel elige `proyecto` como raíz, `npm run build` como compilación y `dist` como salida. También puedes publicar directamente la carpeta compilada. En producción cambia `og:image` por la URL HTTPS absoluta de la portada y verifica su vista previa. Conserva los avisos de licencia al distribuir la web. Los editables y las referencias pueden permanecer fuera del sitio público.

El asistente utiliza respuestas locales. Si más adelante se desea generación de texto, crea un servicio del lado del servidor, limita las peticiones y guarda las credenciales en variables de entorno privadas. GitHub Pages requiere un servicio aparte para esa función. Netlify y Vercel admiten funciones de servidor.

### Reproducir el material de producción

Las herramientas opcionales están en `proyecto/produccion/`. `estudio.py` genera una escena **nueva** en `toma/`, a partir del GLB superior y `props.glb`. Ejecútalo en un proceso de Blender en segundo plano desde `proyecto/` con `blender --background --python produccion/estudio.py`. Usa una instalación con Cycles e importación glTF. El render puede tardar varios minutos.

Para el vídeo, deja Vite en el puerto 5173. Desde `proyecto/produccion/` usa un entorno Python con NumPy, SciPy, Playwright y Chromium instalado para Playwright. El sistema necesita FFmpeg con x264. Los comandos escriben un nuevo juego de fotogramas y una mezcla estéreo.

```sh
python fotogramas.py
python musica.py
ffmpeg -framerate 24 -i frames/%03d.jpg -i score.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,fade=in:0:8,fade=out:228:12" -c:v libx264 -colorspace bt709 -crf 16 -preset fast -movflags +faststart -c:a aac -b:a 192k -shortest Senor00.mp4
```

## Alcance y comprobaciones

- Se comprobó la integridad del ZIP de referencias y se documentaron las ocho imágenes. El GLB pasó el validador de Khronos sin errores ni avisos. Se reabrió el archivo de Blender, se verificaron cámaras, pistas y ausencia de recursos externos pendientes y se renderizó el retrato. Se decodificó el MP4 completo.
- Se compiló la aplicación y se revisaron las escenas en Chromium con WebGL por software. Se comprobaron la navegación, los controles de idioma, el selector de capítulos, el modo director, las capturas en los tres formatos, la lámina, la vista de museo, la terminal, el asistente, las interacciones principales de las demos y el modo sin WebGL. Se probaron encuadres de escritorio y un tamaño móvil simulado de 390 × 844.
- El prólogo usa hitos de inicialización y encendido progresivo. Los espejos son copias de la figura. Las colisiones son geométricas y el escenario conserva en memoria los capítulos ya visitados. El compañero plateado es una interpretación artística independiente de ChatGPT.
- La captura de movimiento se ilustra con datos sintéticos. La red de afinidades se presenta como propuesta. Los prototipos web, los esquemas técnicos y los fragmentos de ejemplo son recreaciones locales. No se suministraron repositorios, capturas originales de los proyectos ni enlaces de contacto.
- Queda validar el rendimiento y la interacción táctil en dispositivos físicos, Safari y Firefox, y revisar el resultado final con Badis. La duración real del tráiler interactivo depende del equipo. No se ha publicado el sitio en redes ni en un alojamiento permanente.

