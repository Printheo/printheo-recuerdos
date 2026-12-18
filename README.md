# Printheo Recuerdos — Web navideña

Sitio estático, responsive y sin dependencias pagas para **Printheo Recuerdos**.
Incluye la identidad visual navideña (**rojo, dorado y crema**), un **video de bienvenida
con reproducción automática** en la parte superior, las dos promociones, un **formulario de
captación en un solo paso**, reproductores de video integrados, enlaces de WhatsApp,
información de envíos, preguntas frecuentes y datos estructurados para buscadores.

> **Estado:** página publicada en GitHub Pages:
> **https://printheo.github.io/printheo-recuerdos/**
> Sigue disponible para revisión local y para moverse a un dominio propio más adelante.

---

## 1. Cómo verla en tu computador

No necesita instalación ni compilación.

### Opción rápida (recomendada)

Desde la carpeta del proyecto:

```bash
python -m http.server 8080
```

Abre `http://localhost:8080` en el navegador.

> Abrir `index.html` con doble clic también funciona, pero algunos navegadores bloquean
> ciertas comprobaciones de archivos locales. Para probar videos y enlaces, usa el servidor local.

---

## 2. Estructura de archivos

```text
/
├─ index.html                  Página principal (incluye el formulario de pedido)
├─ styles.css                  Diseño completo, tema navideño y responsive
├─ script.js                   Menú, animaciones, videos y lógica del formulario
├─ 404.html                    Página de error personalizada
├─ favicon-32.png
├─ apple-touch-icon.png
├─ site.webmanifest            Iconos y datos de aplicación móvil
├─ robots.txt                  Sitemap publicado
├─ sitemap.xml                 URL de GitHub Pages
├─ netlify.toml                Configuración opcional para Netlify
├─ _headers                    Cabeceras para Netlify / Cloudflare Pages
├─ README.md
├─ CREDITS.md                  Créditos de fotografías, tipografías y muestras
└─ assets/
   ├─ fonts/                   Cormorant Garamond + Manrope (locales)
   ├─ icons/                   Rama de pino decorativa
   ├─ images/                  Fotos optimizadas, QR, iconos, OG image y portada del video
   │  └─ samples/              Portadas de las muestras de video
   └─ video/                   Video de bienvenida + 5 muestras MP4
```

---

## 3. Canciones de muestra y videos

El sitio tiene **7 espacios de video de muestras** (además del video de bienvenida).
Actualmente hay **6 muestras reales** integradas:

1. Una salsa para Pamela
2. Cuatro añitos para Theo
3. Rock para papá Miguel
4. Camioneros de corazón
5. Siempre contigo, Abuelo Luis
6. Nuestra canción, Romina y Felipe (YouTube: `gmLlTfSfI6o`)

La **muestra 07** sigue como **“Próximamente”**. La 06 se reproduce desde YouTube con
portada local en `assets/images/samples/romina.jpg`.

### 3.1 Recomendación: usar YouTube

Para la muestra restante —y para el resto a futuro— se recomienda subirlas a YouTube
(preferentemente como **No listadas**) y pasar los enlaces. El sitio ya está preparado para
reproducirlas **dentro de la misma página**, en un reproductor emergente, usando
`youtube-nocookie.com` y carga diferida.

Para activar una muestra de YouTube, edita `index.html` y localiza la tarjeta
correspondiente (por ejemplo, `Muestra 07`). Agrega el enlace o ID:

```html
<article class="video-card video-card--pending reveal"
         data-youtube="https://youtu.be/ID_DEL_VIDEO"
         data-title="Título real de la canción"
         data-subtitle="Estilo · Ocasión"
         data-description="Descripción breve de la historia."
         data-duration="4:20">
```

También puedes cambiar el texto visible dentro de `.video-card__copy` y el número.
El JavaScript detecta el enlace automáticamente, carga la portada de YouTube, activa el
botón y desbloquea el reproductor.

> No necesitas pegar iframes manualmente.

### 3.2 Si prefieres mantener archivos MP4 locales

1. Copia el archivo en `assets/video/` con un nombre sin espacios, por ejemplo `muestra-6.mp4`.
2. Copia una portada en `assets/images/samples/`, por ejemplo `muestra-6.webp`.
3. En la tarjeta de `index.html`, usa:

```html
<article class="video-card reveal"
         data-video="assets/video/muestra-6.mp4"
         data-poster="assets/images/samples/muestra-6.webp"
         data-title="Título"
         data-subtitle="Estilo · Ocasión"
         data-description="Descripción"
         data-duration="4:20">
```

4. Asegúrate de que el `<button>` no tenga el atributo `disabled` y actualiza la portada
   `<img class="video-card__thumb">` si quieres que se vea antes del clic.

**Importante:** los 5 MP4 de muestras actuales pesan entre 7 y 13 MB cada uno (unos 52 MB
en total), además del video de bienvenida (8,2 MB), que sí se descarga al abrir la página
porque se reproduce primero. Las muestras no se descargan hasta que alguien pulsa una
tarjeta, pero el proyecto pesa eso al desplegarse. YouTube es más liviano y se adapta mejor
a conexiones móviles. Si usas Cloudflare Pages, recuerda que cada archivo debe pesar menos
de 25 MiB.

### 3.3 Video de bienvenida (parte superior)

Al entrar a la página, lo primero que aparece bajo la cabecera es el video publicitario
`assets/video/publicidad-navidad.mp4`, con portada `assets/images/video-promo-poster.jpg`:

- Vertical **1080 × 1920**, 30 fps, H.264 + AAC estéreo, **32 s** y **8,2 MB** (el original
  entregado pesaba 187 MB; se optimizó para web).
- **Se reproduce automáticamente con sonido** al cargar la página: primero intenta
  `play()` sin silenciar. No hay botón de sonido.
- Si el navegador bloquea el autoplay con audio (política habitual en Chrome, Safari e
  iOS), arranca en silencio y **activa el sonido solo con el primer gesto**: clic,
  toque, tecla, rueda o desplazamiento. El botón **“Saltar video”** no dispara ese
  desmuteo: detiene el video y deja ver el resto de la página. `Escape` también lo cierra
  cuando el foco está dentro de la sección.
- Usa controles nativos, `playsinline` y `preload="auto"`. Si el navegador bloquea incluso
  el autoplay silenciado (p. ej. ahorro de batería en iPhone), quedan la portada y los
  controles; el primer gesto también inicia la reproducción con sonido.
- El marco 9:16 se adapta al ancho disponible para no desbordar en pantallas angostas.
- Con `prefers-reduced-motion: reduce` no se inicia automáticamente.
- Al cerrarlo, el enlace “ir al inicio” pasa a apuntar al hero para que siga funcionando.

---

## 4. Pendientes antes de la campaña definitiva

La página ya está publicada, pero estos puntos conviene resolverlos antes de difundirla masivamente:

- [x] **Regalo Musical a $15.000 CLP** como oferta de Navidad (antes $19.990), con
      1 canción, cuadro A4 con QR, 5 imanes y dedicatoria.
- [ ] Activar el envío del formulario: pegar una clave de **Web3Forms** en
      `ORDER_CONFIG.web3formsKey` (`script.js`) o completar la activación de
      **FormSubmit** con el primer envío (ver sección 5).
- [x] **Promoción 2** confirmada con **100 fotografías** de 10 × 15 cm por $10.000 CLP.
- [ ] Confirmar si se mantienen solo las **2 promociones** del brief o se agregan los
      planes de “Historia premium” de la web actual.
- [ ] Reemplazar las fotografías de stock por fotos reales de productos y clientes
      (las actuales son referenciales).
- [ ] Completar los datos de **Blue Express** y **Puntos Copec**: tarifas, cobertura y plazos.
- [x] Correo y número de WhatsApp confirmados en el brief.
- [x] **Muestra 06** activada con YouTube («Nuestra canción, Romina y Felipe»).
- [ ] Agregar la **muestra 07** (YouTube o MP4).
- [ ] Opcional: dominio propio. Si se agrega, actualizar `sitemap.xml`, `robots.txt`,
      canonical y las URLs absolutas de Open Graph.
- [ ] Hacer una prueba final en un teléfono Android y un iPhone.

### Diferencia detectada con la web actual

La web actual muestra:

- 100 fotografías por $10.000 CLP.
- Tarjeta musical por $19.990 CLP.
- Historia premium por $29.990 CLP.

Esta versión usa la **oferta de Navidad autorizada**:

- **Regalo Musical** por **$15.000 CLP** (antes $19.990), con canción, cuadro A4 con QR,
  5 imanes y dedicatoria.
- **Recuerdos Impresos** por $10.000 CLP, con **100 fotografías de 10 × 15 cm**
  (cantidad confirmada; coincide con la web actual).

Si quieres volver al precio anterior o migrar los planes de la web actual, hay que
cambiarlo en `index.html` (tarjetas, formulario y JSON-LD) y confirmarlo antes de publicar.

---

## 5. Formulario de pedido

La sección **Pedido** (`#pedido`, entre “Cómo funciona” y “Ocasiones”) tiene un formulario
de captación en **un solo paso**, sin backend:

- **Promoción:** Regalo Musical ($15.000, por defecto) o Recuerdos Impresos ($10.000).
- **Obligatorios:** nombre, WhatsApp, para quién es y consentimiento.
- **Opcionales:** ocasión, correo y una frase sobre lo que quiere regalar.

La idea es captar al cliente con el mínimo de datos y luego coordinar por WhatsApp la
historia, el estilo y la foto. El formulario es el gancho; la conversación completa el brief.

Detalles de funcionamiento:

- Valida campo por campo, con mensajes en español y foco en el primer error.
- Guarda un borrador en `localStorage` mientras se escribe (no se envía nada hasta pulsar
  **“Quiero mi canción”**).
- Genera un **código de pedido** con formato `PR-YYMMDD-XX`.
- Al enviar, muestra una pantalla de éxito con el código y un botón
  **“Continuar por WhatsApp”** con el mensaje ya escrito.
- Si el envío falla, ofrece un enlace a WhatsApp con los datos ya completados.
- Incluye un campo trampa (`_honey`) contra bots y una política de datos en `<details>`.

### 5.1 Activar el envío al correo

El destino es **regala.cancion.vida@gmail.com**. Hay dos caminos:

**Opción A — FormSubmit (ya configurada, requiere activación):**
el formulario envía a `https://formsubmit.co/ajax/regala.cancion.vida@gmail.com`.
La primera vez, FormSubmit manda un correo de activación: hay que abrirlo y confirmar.
Después de eso, los pedidos llegan a la bandeja.

**Opción B — Web3Forms (recomendada para producción):**

1. Crear una clave gratuita en <https://web3forms.com> con el correo del negocio.
2. Pegar la clave en `script.js`:

```js
const ORDER_CONFIG = {
  web3formsKey: "TU_CLAVE_AQUI",
  fallbackEmail: "regala.cancion.vida@gmail.com",
  whatsapp: "56987326010"
};
```

Si hay clave, el formulario usa Web3Forms; si está vacía, sigue usando FormSubmit.

> **Prueba:** envía un pedido real de prueba y confirma que llega al correo. El código de
> pedido permite reconocerlo.

---

## 6. Envíos

La sección de envíos menciona **Blue Express** y **Puntos Copec**, pero deja
**tarifa, cobertura y plazo como “Por confirmar”**, tal como se solicitó. No se inventaron
valores. Antes de publicar, reemplaza esos textos por los datos reales.

---

## 7. Publicación gratuita

El proyecto es estático: no requiere backend ni build. **La versión actual está publicada en
GitHub Pages:**

**https://printheo.github.io/printheo-recuerdos/**

Repositorio: `https://github.com/printheo/printheo-recuerdos`

Para actualizar el sitio publicado:

```bash
git add -A
git commit -m "Actualiza contenido"
git push
```

GitHub Pages vuelve a publicar automáticamente en uno o dos minutos.

### Otras opciones gratuitas

#### Netlify

1. Entra a [netlify.com](https://www.netlify.com/).
2. Crea un sitio nuevo y arrastra la carpeta completa del proyecto, o conecta el repositorio.
3. Build command: **vacío**.
4. Publish directory: **`.`** (la raíz).
5. Cuando tengas dominio, configúralo en *Domain management* y actualiza el sitemap.

`netlify.toml` ya incluye la configuración de publicación y cabeceras.

#### Vercel

1. Importa el repositorio en [vercel.com](https://vercel.com/).
2. Framework preset: **Other**.
3. Build command: vacío. Output directory: **`.`**.
4. Publica.

#### Cloudflare Pages

1. Entra a [pages.cloudflare.com](https://pages.cloudflare.com/).
2. Conecta el repositorio.
3. Build command: vacío. Build output directory: **/**.
4. Publica. El archivo `_headers` aplica las cabeceras de seguridad y caché.

> La página ya fue autorizada y publicada. Si se migra a otro dominio, hay que actualizar
> canonical, Open Graph, `robots.txt` y `sitemap.xml`.

---

## 8. SEO y redes sociales

Ya están incluidos:

- `<title>` y meta description orientados a la búsqueda.
- Open Graph y Twitter Card con URLs absolutas.
- Datos estructurados `Store` + dos ofertas en CLP, con `url` e `image` absolutas.
- Enlace `canonical` apuntando a la URL publicada.
- HTML semántico, textos alternativos y jerarquía de encabezados.
- Imagen Open Graph de 1200 × 630 (`assets/images/og-printheo.jpg`).
- `robots.txt` y `sitemap.xml` actualizados con la URL publicada.

**Recomendado después de publicar:**

1. Enviar `https://printheo.github.io/printheo-recuerdos/sitemap.xml`
   en Google Search Console.
2. Compartir el enlace en WhatsApp y redes para comprobar la vista previa (Open Graph).
3. Si se usa un dominio propio, actualizar canonical, Open Graph, `robots.txt` y `sitemap.xml`.
4. A futuro, mover los videos a YouTube para no gastar el ancho de banda de GitHub Pages.

---

## 9. Cómo editar contenido

- **Precios y textos de promociones:** busca `Regalo Musical`, `Recuerdos Impresos` o
  `15.000` en `index.html` (también están en el formulario y en el JSON-LD).
- **WhatsApp:** todas las URLs usan `https://wa.me/56987326010?text=...`. Si cambia el
  número o el mensaje inicial, reemplaza todas las apariciones.
- **Correo:** busca `regala.cancion.vida@gmail.com`.
- **Colores y tipografías:** variables CSS al inicio de `styles.css`. La paleta navideña
  vive en `--forest-*` (rojos), `--gold-*` y `--cream`.
- **Video de cada muestra:** atributos `data-video`, `data-youtube`, `data-poster`,
  `data-title`, `data-subtitle`, `data-description` y `data-duration` en `index.html`.
- **Video de bienvenida:** `section.intro-video` en `index.html`, estilos `.intro-video*`
  en `styles.css` y lógica de autoplay con fallback de sonido y cierre en `script.js`
  (bloque “Video de bienvenida”). Para reemplazarlo, sustituye
  `assets/video/publicidad-navidad.mp4` y `assets/images/video-promo-poster.jpg`
  manteniendo el formato vertical.
- **Formulario:** campos en `#order-form` (`index.html`) y lógica en `script.js`
  (validación, borrador, código de pedido y envío).

El formulario envía los pedidos a **regala.cancion.vida@gmail.com** con Web3Forms o
FormSubmit (ver sección 5.1). Las fotos se piden por WhatsApp al finalizar, con el código
de pedido incluido en el mensaje.

---

## 10. Pruebas realizadas

Revisión hecha en navegador Chromium con servidor local (`http://127.0.0.1:8080`).

### Contenido y enlaces

- 17 enlaces de WhatsApp, todos con el número **+56987326010** y el mensaje exacto
  «Hola, quiero conocer las promociones navideñas de Printheo Recuerdos».
- 4 enlaces `mailto:` al correo **regala.cancion.vida@gmail.com**.
- Precios y cantidades exactos: **$15.000** (oferta de Navidad, antes $19.990: 1 canción,
  cuadro A4 con QR, 5 imanes, dedicatoria) y **$10.000** (100 fotos de 10 × 15 cm).
  Sin rastros de $29.990, planes premium ni otros transportistas.
- Promoción 2 con **100 fotografías** en la tarjeta visible, la etiqueta de la imagen,
  la meta description, el JSON-LD y el detalle dinámico del formulario.
- 8 anclas internas (`#inicio`, `#promociones`, `#como-funciona`, `#canciones`,
  `#envios`, `#preguntas`, `#contacto`, `#contenido`), todas con destino existente.
- Sin IDs duplicados y sin referencias `aria-*` rotas.

### Formulario de pedido

- Con el formulario vacío, **Quiero mi canción** marca los 4 campos obligatorios
  (nombre, WhatsApp, para quién y consentimiento) y muestra el mensaje de cada uno.
- Los campos opcionales (ocasión, correo y mensaje) **no bloquean** el envío.
- Se probó con el envío interceptado: genera el código `PR-YYMMDD-XX`, muestra la
  pantalla de éxito, arma el mensaje de WhatsApp con el código y borra el borrador.
- El borrador se guarda mientras se escribe y se restaura al volver a la página.
- El selector de promoción actualiza el detalle de lo incluido y usa $15.000 por defecto.
- Envío real pendiente de activación (Web3Forms o FormSubmit): ver sección 5.1.

### Video de bienvenida

- Al cargar la página el video arranca solo, en 1080 × 1920 y con 32,1 s de duración.
  Se probaron los dos caminos: con autoplay permitido inicia con sonido (`muted = false`);
  simulando el rechazo del primer `play()` arranca silenciado y se desmutea con el primer
  `pointerdown`, `keydown` o `scroll`. No queda botón de sonido.
- El `pointerdown` sobre **Saltar video** no desmutea; el clic cierra el video. `Escape`
  también lo cierra. En ambos casos pausa, reinicia, oculta la sección, mueve el foco al
  hero y le traspasa `id="inicio"`; el enlace “ir al inicio” sigue funcionando.
- Si el usuario desmutea desde los controles nativos, se retira el desmuteo automático
  pendiente para no sobrescribir su elección.
- Revisado a 1440 × 900, 768 × 1024, 390 × 844, 320 × 568 y 320 × 1200: solo queda el
  botón **Saltar video** alineado a la derecha; el marco 9:16 se adapta al ancho, no se
  sale de la pantalla y no hay desbordamiento horizontal.
- Archivo optimizado de 8,2 MB (original: 187 MB), 32 s, H.264/AAC con `faststart`.

### Archivos y multimedia

- 31 imágenes `<img>` verificadas (más la portada del video de bienvenida): todas existen,
  decodifican y tienen `width`/`height`. Las que no se ven en la primera pantalla usan
  `loading="lazy"`; se comprobó que cargan al hacer scroll.
- 5 videos MP4 reales cargan y reproducen: Pamela 4:15, Theo 4:40, Miguel 4:56,
  Camioneros 5:14, Luis 3:41 (1280 × 720).
- Reproductor: abre con clic, autoplay, controles nativos, cierre con botón y con
  `Escape`, y limpia el `<video>` al cerrar. La tarjeta «Próximamente» sigue
  deshabilitada y no abre el diálogo.
- La muestra 06 abre un iframe de `youtube-nocookie.com` con el video `gmLlTfSfI6o`,
  que se destruye al cerrar; usa portada local y carga diferida.
- Los MP4 de muestras no se descargan hasta pulsar una tarjeta. El video de bienvenida
  (8,2 MB) sí se carga al abrir la página porque se reproduce primero.

### Responsive y accesibilidad

- Rediseño **rojo, dorado y crema** tomado del flyer navideño: hero rojo, franja dorada,
  botones metálicos, bolas, luces y gorro de Papá Noel sobre el cuadro.
- Precio de oferta destacado con cinta dorada ($15.000) y texto “Antes $19.990”.
- Revisión visual a 1440, 800, 390 y 320 px: sin desbordamiento horizontal.
- Formulario: una columna en móvil, dos en escritorio, y botones a ancho completo.
- Grilla de videos: 4 + 3 centrada en escritorio, 2 columnas en tablet y 1 en móvil.
- Menú móvil: abre y cierra, bloquea el scroll, enfoca el botón de cierre,
  atrapa el foco en ambos sentidos, se cierra con `Escape`, restaura el foco en el
  botón de apertura y vuelve a aplicar `inert`.
- Botón flotante de WhatsApp oculto al inicio en móvil y visible tras hacer scroll.
- Lighthouse: **Accesibilidad 100, Buenas prácticas 100, SEO 100**.
  Se corrigieron contrastes de dorado y del pie de página, orden de encabezados y
  nombres accesibles de botones y tarjetas.
- Estilos de movimiento reducido y de impresión incluidos.

### Publicación

- Sitio publicado y verificado en **https://printheo.github.io/printheo-recuerdos/**
  (HTTP 200).
- CSS, imágenes, manifest y los 6 videos MP4 (5 muestras + video de bienvenida) responden
  con el tipo de contenido correcto.
- La página **404 personalizada** también se sirve en rutas inexistentes.
- Consola del navegador sin errores en la versión pública.

### Pendiente de probar / completar

- Prueba final en un **Android real** y un **iPhone real** (solo se emuló el ancho).
  Incluye comprobar el autoplay con sonido, el desmuteo al primer gesto cuando el
  navegador bloquea el audio y el botón **Saltar video** en ambos.
- Medición de rendimiento (Core Web Vitals) en un servidor real.
- Muestras **07**.
- Datos definitivos de envío, fotos reales y, opcionalmente, un dominio propio.

---

## 11. Créditos

Ver `CREDITS.md`.
