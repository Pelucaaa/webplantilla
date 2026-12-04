/* =========================================================
   Barberia Xamfrà — interacción
   - Menú móvil
   - Cabecera al hacer scroll y enlace activo
   - Pestañas de la carta de servicios
   - Horario: día de hoy y "abierto / cerrado ahora"
   - Formulario de reserva (demo, no envía datos)
   - Aparición suave de secciones
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Horario (edítalo aquí y se actualiza todo) ----------
     Clave = día de la semana (0 domingo … 6 sábado).
     Valor = [abre, cierra] en horas, o null si está cerrado. */
  var HORARIO = {
    0: null,
    1: null,
    2: [10, 20],
    3: [10, 20],
    4: [10, 21],
    5: [10, 21],
    6: [9, 15]
  };
  var DURACION_HUECO = 30; // minutos entre citas

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu");

  function cerrarMenu() {
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }
  toggle.addEventListener("click", function () {
    var abierto = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!abierto));
    nav.classList.toggle("is-open", !abierto);
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) cerrarMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") cerrarMenu();
  });

  /* ---------- Cabecera y enlace activo ---------- */
  var header = document.getElementById("cabecera");
  window.addEventListener("scroll", function () {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }, { passive: true });

  var enlaces = nav.querySelectorAll("a[href^='#']:not(.btn)");
  if ("IntersectionObserver" in window) {
    var obsSecciones = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        enlaces.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { obsSecciones.observe(s); });
  }

  /* ---------- Pestañas de servicios (accesibles con teclado) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[role='tab']"));
  function activarTab(tab) {
    tabs.forEach(function (t) {
      var activo = t === tab;
      t.setAttribute("aria-selected", String(activo));
      t.tabIndex = activo ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !activo;
      if (activo) {
        panel.classList.remove("is-entering");
        void panel.offsetWidth; // reinicia la animación
        panel.classList.add("is-entering");
      }
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { activarTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      var sig = tabs[(i + dir + tabs.length) % tabs.length];
      sig.focus();
      activarTab(sig);
    });
  });

  /* ---------- Horario: hoy y estado ---------- */
  var ahora = new Date();
  var hoy = ahora.getDay();
  var filaHoy = document.querySelector("#horario tr[data-day='" + hoy + "']");
  if (filaHoy) filaHoy.classList.add("is-today");

  var estado = document.getElementById("estado");
  var textoEstado = estado.querySelector(".status-text");
  var franja = HORARIO[hoy];
  var horaDec = ahora.getHours() + ahora.getMinutes() / 60;
  if (franja && horaDec >= franja[0] && horaDec < franja[1]) {
    estado.classList.add("is-open");
    textoEstado.textContent = "Abierto ahora · hasta las " + franja[1] + ":00";
  } else {
    estado.classList.add("is-closed");
    textoEstado.textContent = "Cerrado ahora · " + proximaApertura();
  }

  function proximaApertura() {
    var nombres = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    if (franja && horaDec < franja[0]) return "abrimos hoy a las " + franja[0] + ":00";
    for (var i = 1; i <= 7; i++) {
      var d = (hoy + i) % 7;
      if (HORARIO[d]) return "abrimos el " + nombres[d] + " a las " + HORARIO[d][0] + ":00";
    }
    return "";
  }

  /* ---------- Reserva ---------- */
  var form = document.getElementById("form-reserva");
  var inputFecha = document.getElementById("fecha");
  var cajaHoras = document.getElementById("horas");
  var ok = document.getElementById("reserva-ok");
  var resumen = document.getElementById("reserva-resumen");

  function aISO(d) {
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + dd;
  }
  function deISO(s) {
    var p = s.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  var max = new Date();
  max.setDate(max.getDate() + 60);
  inputFecha.min = aISO(ahora);
  inputFecha.max = aISO(max);

  // Ocupación simulada: siempre la misma para un mismo día (parece real).
  function ocupado(fechaISO, minutos) {
    var semilla = 0;
    var clave = fechaISO + ":" + minutos;
    for (var i = 0; i < clave.length; i++) semilla = (semilla * 31 + clave.charCodeAt(i)) % 9973;
    return semilla % 3 === 0;
  }

  function pintarHoras() {
    cajaHoras.innerHTML = "";
    var valor = inputFecha.value;
    if (!valor) {
      cajaHoras.innerHTML = '<p class="slots-empty">Elige un día para ver las horas libres.</p>';
      return;
    }
    var fecha = deISO(valor);
    var fr = HORARIO[fecha.getDay()];
    if (!fr) {
      cajaHoras.innerHTML = '<p class="slots-empty">Ese día descansamos. Prueba de martes a sábado.</p>';
      return;
    }
    var esHoy = valor === aISO(new Date());
    var minAhora = new Date().getHours() * 60 + new Date().getMinutes();
    var libres = 0;
    for (var m = fr[0] * 60; m < fr[1] * 60; m += DURACION_HUECO) {
      var h = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
      var noDisponible = ocupado(valor, m) || (esHoy && m <= minAhora + 30);
      if (!noDisponible) libres++;
      var label = document.createElement("label");
      label.className = "slot";
      label.innerHTML = '<input type="radio" name="hora" value="' + h + '"' + (noDisponible ? " disabled" : "") + '><span>' + h + "</span>";
      if (noDisponible) label.title = "Hora ocupada";
      cajaHoras.appendChild(label);
    }
    if (!libres) {
      cajaHoras.innerHTML = '<p class="slots-empty">Ese día ya está completo. ¿Probamos otro?</p>';
    }
  }
  inputFecha.addEventListener("change", function () {
    limpiarError("fecha");
    limpiarError("hora");
    pintarHoras();
  });
  cajaHoras.addEventListener("change", function () { limpiarError("hora"); });

  function marcarError(campo, msg) {
    var p = document.getElementById("err-" + campo);
    p.textContent = msg;
    p.closest(".field").classList.add("has-error");
  }
  function limpiarError(campo) {
    var p = document.getElementById("err-" + campo);
    p.textContent = "";
    p.closest(".field").classList.remove("has-error");
  }
  ["servicio", "nombre", "telefono"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () { limpiarError(id); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var datos = new FormData(form);
    var errores = [];

    if (!datos.get("servicio")) { marcarError("servicio", "Dinos qué servicio quieres."); errores.push("servicio"); }

    var f = datos.get("fecha");
    if (!f) { marcarError("fecha", "Elige un día."); errores.push("fecha"); }
    else if (!HORARIO[deISO(f).getDay()]) { marcarError("fecha", "Ese día está cerrado. Abrimos de martes a sábado."); errores.push("fecha"); }

    if (!datos.get("hora")) { marcarError("hora", "Elige una hora libre."); errores.push("hora"); }

    var nombre = (datos.get("nombre") || "").trim();
    if (nombre.length < 2) { marcarError("nombre", "Escribe tu nombre para saber a quién esperamos."); errores.push("nombre"); }

    var tel = (datos.get("telefono") || "").replace(/[\s.-]/g, "");
    if (!/^(\+34)?[6789]\d{8}$/.test(tel)) { marcarError("telefono", "Revisa el móvil: 9 cifras, por ejemplo 612 345 678."); errores.push("telefono"); }

    if (errores.length) {
      var primero = document.getElementById(errores[0] === "hora" ? "fecha" : errores[0]);
      primero.focus();
      return;
    }

    var boton = form.querySelector("button[type='submit']");
    boton.disabled = true;
    boton.textContent = "Reservando…";

    setTimeout(function () {
      var fechaTxt = deISO(f).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
      var con = datos.get("estilista") === "Cualquiera" ? "" : " con " + datos.get("estilista");
      resumen.textContent = nombre + ", te esperamos el " + fechaTxt + " a las " + datos.get("hora") + " para " +
        datos.get("servicio").toLowerCase() + con + ". Te escribiremos por WhatsApp para confirmar.";
      form.hidden = true;
      ok.hidden = false;
      ok.focus();
      boton.disabled = false;
      boton.textContent = "Confirmar cita";
    }, 900);
  });

  document.getElementById("otra-cita").addEventListener("click", function () {
    form.reset();
    pintarHoras();
    ok.hidden = true;
    form.hidden = false;
    document.getElementById("servicio").focus();
  });

  /* ---------- Año en el pie ---------- */
  document.getElementById("anio").textContent = new Date().getFullYear();

  /* ---------- Aparición suave ---------- */
  var revelar = document.querySelectorAll(".section-head, .menu-panel:not([hidden]), .member, .salon-art, .salon-copy, .booking-form, .visit-grid > *");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    revelar.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (el.classList.contains("member") ? (i % 3) * 90 : 0) + "ms";
      obs.observe(el);
    });
  }
})();
