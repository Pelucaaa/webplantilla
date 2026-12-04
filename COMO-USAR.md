# Cómo usar la plantilla "Barberia Xamfrà"

Web de demostración de una barbería ficticia de Gràcia (Barcelona). Sirve para enseñarla a clientes y para reutilizarla con sus datos.

## Qué hay en la carpeta

```
webplantilla/
├── index.html        → todo el contenido (textos, precios, equipo, horario)
├── css/styles.css    → diseño: colores, fuentes, tamaños
├── js/main.js        → menú móvil, pestañas, horario "abierto ahora" y formulario de cita
└── img/              → imágenes SVG propias (logo, ilustraciones, mapa, baldosa)
```

## Verla

Doble clic en `index.html` y se abre en el navegador. No hace falta instalar nada.
Con VS Code puedes usar la extensión **Live Server** para que se recargue sola al guardar.

## Adaptarla a un cliente real (orden recomendado)

1. **Nombre y textos** → en `index.html` busca (Ctrl+F) "Xamfrà" y cámbialo. Reescribe los textos de cada sección con lo que te cuente el cliente.
2. **Precios** → en `index.html`, sección `id="servicios"`. Cada servicio es una línea `<li>` con nombre, detalle, duración y precio. Copia y pega una línea para añadir otro.
3. **Servicios del formulario** → en el mismo archivo, el `<select id="servicio">`. Que coincida con la carta.
4. **Equipo** → sección `id="equipo"`. Cambia nombres, cargos y textos. Para usar fotos reales, pon las imágenes en `img/` (mejor .webp o .jpg, unos 800×1000 px) y cambia el `src`.
5. **Horario** → dos sitios:
   - la tabla de `index.html` (`id="horario"`), lo que ve el visitante;
   - el objeto `HORARIO` al principio de `js/main.js`, que calcula "abierto ahora" y las horas libres.
6. **Dirección y teléfono** → sección `id="visitanos"`. El enlace `tel:` debe llevar el número sin espacios.
7. **Colores** → arriba de `css/styles.css`, bloque `:root`. Cambiando `--green`, `--red` y `--brass` cambia toda la web.
8. **Fuentes** → se cargan de Google Fonts en el `<head>` de `index.html` (Gloock y Hanken Grotesk). Si cambias una, cámbiala también en `--font-display` / `--font-body`.
9. **Mapa** → `img/mapa.svg` es un dibujo. Para un cliente real cámbialo por un mapa de Google Maps (Compartir → Insertar un mapa → pega el `<iframe>`).

## El formulario de cita

Ahora es **demo**: valida los datos y muestra la confirmación, pero no envía nada. Para un cliente real hay tres opciones, de más fácil a más completa:

- Botón que abra WhatsApp con el mensaje ya escrito (`https://wa.me/34XXXXXXXXX?text=...`).
- Enviarlo por correo con un servicio gratuito tipo Formspree o Netlify Forms.
- Sustituirlo por el enlace o widget de su sistema de reservas (Booksy, Treatwell, Google Reservas…).

## Publicarla en internet

- **Gratis para enseñarla:** GitHub Pages o Netlify (arrastrar la carpeta).
- **Para el cliente:** su dominio (.es o .com, unos 10–30 €/año) apuntando a Netlify o a un hosting básico.

## Antes de entregar

- Revisar en móvil y en ordenador.
- Quitar el aviso "Web de demostración" (sección reserva y pie).
- Cambiar `<title>` y `<meta name="description">` por los del cliente (sale en Google).
- Añadir aviso legal, política de privacidad y de cookies si hay formulario real o analítica.
