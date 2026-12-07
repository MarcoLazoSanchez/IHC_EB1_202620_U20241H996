/* Ricardo Palma Contigo - Navegación, interacciones y simulación de IA */

const secciones = document.querySelectorAll(".screen-section");
const enlaces = document.querySelectorAll(".nav a");
const toast = document.querySelector("#toast");
let pantallaActual = 1;

/* Navegación entre las tres interfaces */

function mostrarPantalla(numero, desplazar = true){
    secciones.forEach((s) => {
        s.classList.toggle("hidden", s.dataset.index !== String(numero));
    });
    enlaces.forEach((a) => {
        a.classList.toggle("active", a.dataset.screen === String(numero));
    });
    pantallaActual = numero;
    const seccion = document.querySelector("#pantalla" + numero);
    if (desplazar) seccion.scrollIntoView({behavior: "smooth"});
    simularIA(seccion);
}

enlaces.forEach((a) => {
    a.addEventListener("click", (e) => {
        e.preventDefault();
        if (a.dataset.screen === "paleta"){
            document.querySelector("#paleta").scrollIntoView({behavior: "smooth"});
            return;
        }
        mostrarPantalla(Number(a.dataset.screen));
    });
});

/* Mensajes emergentes (retroalimentación del sistema) */

function avisar(texto){
    toast.textContent = texto;
    toast.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => toast.classList.remove("show"), 3500);
}

function codigoCita(){
    return "RP-" + Math.floor(1000 + Math.random() * 9000);
}

/* Lectura en voz alta */

function leer(texto){
    if (!("speechSynthesis" in window)){
        avisar("Tu navegador no permite lectura en voz alta.");
        return;
    }
    speechSynthesis.cancel();
    const voz = new SpeechSynthesisUtterance(texto);
    voz.lang = "es-PE";
    voz.rate = 0.9;
    speechSynthesis.speak(voz);
    avisar("🔊 Leyendo en voz alta...");
}

/* Tamaño de letra */

let tamano = 16;
function cambiarLetra(paso){
    tamano = Math.min(22, Math.max(14, tamano + paso));
    document.body.style.setProperty("--base", tamano + "px");
    avisar("Tamaño de letra: " + tamano + " px");
}

/* Acciones de los botones */

const acciones = {
    reserve: () => avisar("✔ Cita registrada correctamente. Código: " + codigoCita() + ". Te enviaremos un recordatorio."),
    emergency: () => avisar("🚑 Conectando con Emergencia de la clínica (simulación)."),
    advisor: () => avisar("👤 Un asesor humano te contactará en 2 minutos."),
    share: () => avisar("🔗 Enlace oficial copiado. Siempre muestra la versión actualizada."),
    save: () => avisar("Guardado. Puedes retomarlo cuando quieras."),
    back: () => avisar("Volviste al paso anterior sin perder tus datos."),
    next: () => validarYContinuar(),
    print: () => avisar("🖨 Comprobante listo para imprimir."),
    qr: () => avisar("✔ Código QR de admisión generado. Muéstralo en recepción."),
    upload: () => avisar("📎 Documento registrado. Lo verificaremos antes de tu cita."),
    renew: () => avisar("✔ Receta renovada. Puedes recogerla en farmacia."),
    block: () => avisar("🔒 Acceso bloqueado. Te recomendamos cambiar tu contraseña."),
    okaccess: () => avisar("Gracias. Acceso confirmado como seguro."),
    explain: () => avisar("💬 La IA te explicará este paso con palabras simples (simulación)."),
    help: () => avisar("Ayuda: toca una opción o pulsa «Hablar con un asesor»."),
    fontup: () => cambiarLetra(2),
    fontdown: () => cambiarLetra(-2),
    prev: () => mostrarPantalla(pantallaActual > 1 ? pantallaActual - 1 : 3),
    add: () => avisar("Agregar un nuevo familiar o elemento (prototipo)."),
    alerts: () => avisar("🔔 No tienes avisos nuevos."),
    search: () => avisar("🔍 Buscador: escribe una especialidad, médico o síntoma."),
    filters: () => avisar("Filtros: seguro, precio, sede y horario."),
    info: () => avisar("Mostrando más información (prototipo).")
};

document.addEventListener("click", (e) => {
    const boton = e.target.closest("[data-action]");
    if (!boton) return;
    const accion = boton.dataset.action;
    if (accion === "speak"){
        const seccion = boton.closest(".screen-section");
        const ia = boton.closest(".ai-card");
        const texto = ia ? ia.querySelector(".ai-text").dataset.text : seccion.querySelector(".phone-screen").innerText;
        leer(texto);
        return;
    }
    if (accion === "reserve" || accion === "renew" || accion === "qr"){
        /* Evita clics repetidos mientras se procesa (visibilidad del estado) */
        boton.disabled = true;
        const original = boton.textContent;
        boton.textContent = "Procesando...";
        setTimeout(() => {
            boton.disabled = false;
            boton.textContent = original;
            acciones[accion]();
        }, 900);
        return;
    }
    (acciones[accion] || acciones.info)();
});

/* Selección de chips, opciones y perfiles */

document.querySelectorAll(".chips, .option-grid, .avatars").forEach((grupo) => {
    grupo.addEventListener("click", (e) => {
        const item = e.target.closest(".chip, .option, .avatar");
        if (!item) return;
        grupo.querySelectorAll(".chip, .option, .avatar").forEach((x) => x.classList.remove("active"));
        item.classList.add("active");
        avisar("Seleccionado: " + item.innerText.replace(/\n/g, " "));
    });
});

/* Validación de campos numéricos (prevención de errores) */

document.querySelectorAll("input[data-len]").forEach((campo) => {
    campo.addEventListener("input", () => validarCampo(campo));
});

function validarCampo(campo){
    const largo = Number(campo.dataset.len);
    if (!largo) return true;
    campo.value = campo.value.replace(/\D/g, "").slice(0, largo);
    const caja = campo.closest(".field");
    const mensaje = caja.querySelector(".field-error");
    const ok = campo.value.length === largo;
    caja.classList.toggle("error", !ok && campo.value.length > 0);
    mensaje.classList.toggle("hidden", ok || campo.value.length === 0);
    if (!ok) mensaje.textContent = "⚠ Debe tener " + largo + " números. Te faltan " + (largo - campo.value.length) + ".";
    return ok;
}

function validarYContinuar(){
    const seccion = document.querySelector("#pantalla" + pantallaActual);
    const campos = seccion.querySelectorAll("input[data-len]");
    let todoBien = true;
    campos.forEach((c) => { if (!validarCampo(c) || c.value === "") todoBien = false; });
    avisar(todoBien ? "✔ Paso guardado. Continúa con el siguiente." : "Revisa los campos marcados en rojo.");
}

/* Interruptores de accesibilidad y permisos */

document.querySelectorAll(".toggle input").forEach((sw) => {
    aplicarInterruptor(sw, false);
    sw.addEventListener("change", () => aplicarInterruptor(sw, true));
});

function aplicarInterruptor(sw, mostrar){
    const f = sw.dataset.feature;
    if (f === "big") document.body.classList.toggle("big", sw.checked);
    if (f === "contrast") document.body.classList.toggle("contrast", sw.checked);
    if (mostrar){
        const nombre = sw.closest(".toggle").innerText.trim();
        avisar(nombre + (sw.checked ? ": activado" : ": desactivado"));
    }
}

/* Simulación de IA: la respuesta se "escribe" al abrir la pantalla */

function simularIA(seccion){
    seccion.querySelectorAll(".ai-card .ai-text").forEach((p) => {
        const completo = p.dataset.text;
        if (p.escribiendo) clearInterval(p.escribiendo);
        p.textContent = "";
        p.classList.add("typing");
        let i = 0;
        p.escribiendo = setInterval(() => {
            p.textContent = completo.slice(0, i++);
            if (i > completo.length){
                clearInterval(p.escribiendo);
                p.classList.remove("typing");
            }
        }, 18);
    });
}

/* Cerrar y volver a abrir el asistente (control del usuario) */

document.querySelectorAll(".ai-close").forEach((x) => {
    x.addEventListener("click", () => {
        const tarjeta = x.closest(".ai-card");
        tarjeta.classList.add("closed");
        const reabrir = document.createElement("button");
        reabrir.className = "outline-btn small ai-reopen";
        reabrir.textContent = "Mostrar asistente IA";
        reabrir.addEventListener("click", () => {
            tarjeta.classList.remove("closed");
            reabrir.remove();
        });
        tarjeta.after(reabrir);
    });
});

/* Inicio */
mostrarPantalla(1, false);
