const pages      = Array.from(document.querySelectorAll(".page"));
const totalPages = pages.length;
let current      = 0;
let isAnimating  = false;

let inLetter       = false;   /* true cuando ya se abrió la carta final */
let listenersReady = false;

/* ── Inicializar / reiniciar el libro (también se usa al volver al candado) ── */
function init() {
    current     = 0;
    isAnimating = false;
    inLetter    = false;
    pages.forEach((page, i) => {
        page.removeAttribute("style");
        page.classList.remove("active", "flip-up", "flip-down-start", "flip-down-end");
        if (i === 0) page.classList.add("active");
        if (!listenersReady) addListeners(page);
    });
    listenersReady = true;
}

/* ── Listeners botones ── */
function addListeners(page) {
    const nextBtn = page.querySelector(".next-btn");
    const prevBtn = page.querySelector(".prev-btn");

    if (nextBtn) {
        nextBtn.addEventListener("click",    (e) => { e.stopPropagation(); goNext(); });
        nextBtn.addEventListener("touchend", (e) => { e.preventDefault(); e.stopPropagation(); goNext(); }, { passive: false });
    }
    if (prevBtn) {
        prevBtn.addEventListener("click",    (e) => { e.stopPropagation(); goPrev(); });
        prevBtn.addEventListener("touchend", (e) => { e.preventDefault(); e.stopPropagation(); goPrev(); }, { passive: false });
    }
}

/* ══════════════════════════════
   SIGUIENTE — la página actual gira hacia arriba
══════════════════════════════ */
function goNext() {
    if (isAnimating || inLetter) return;

    /* última página → abrir la carta final */
    if (current >= totalPages - 1) {
        if (typeof openLetter === "function") openLetter();
        return;
    }
    isAnimating = true;

    const leaving = pages[current];
    const entering = pages[current + 1];

    /* mostrar la siguiente detrás, sin animación */
    entering.style.transition = "none";
    entering.classList.remove("flip-up", "flip-down-start", "flip-down-end");
    entering.style.opacity = "1";
    entering.style.zIndex  = "8";
    entering.style.transform = "rotateX(0deg)";

    /* forzar reflow */
    entering.getBoundingClientRect();

    /* animar la actual girando hacia arriba */
    leaving.classList.remove("active");
    leaving.classList.add("flip-up");
    leaving.style.zIndex = "9";

    setTimeout(() => {
        /* limpiar la que se fue */
        leaving.classList.remove("flip-up");
        leaving.style.zIndex    = "";
        leaving.style.opacity   = "0";
        leaving.style.transform = "";

        /* activar la nueva */
        entering.style.transition = "";
        entering.style.zIndex     = "10";
        entering.classList.add("active");
        entering.style.opacity    = "1";
        entering.style.transform  = "";

        current++;
        isAnimating = false;
    }, 680);
}

/* ══════════════════════════════
   ANTERIOR — la página anterior "cae" desde arriba
══════════════════════════════ */
function goPrev() {
    if (isAnimating || inLetter || current <= 0) return;
    isAnimating = true;

    const leaving  = pages[current];
    const entering = pages[current - 1];

    /* posicionar la anterior en estado girado (arriba) sin transición */
    entering.style.transition = "none";
    entering.classList.remove("active", "flip-up", "flip-down-start", "flip-down-end");
    entering.classList.add("flip-down-start");
    entering.style.opacity   = "1";
    entering.style.zIndex    = "9";

    /* forzar reflow */
    entering.getBoundingClientRect();

    /* bajar la actual */
    leaving.classList.remove("active");
    leaving.style.zIndex   = "8";
    leaving.style.opacity  = "1";

    /* animar la anterior cayendo hacia abajo */
    entering.style.transition = "";
    entering.classList.remove("flip-down-start");
    entering.classList.add("flip-down-end");

    setTimeout(() => {
        /* limpiar la que quedó atrás */
        leaving.style.zIndex   = "";
        leaving.style.opacity  = "0";
        leaving.style.transform = "";

        /* activar la anterior */
        entering.classList.remove("flip-down-end");
        entering.style.transition = "";
        entering.style.zIndex     = "10";
        entering.style.transform  = "";
        entering.classList.add("active");

        current--;
        isAnimating = false;
    }, 680);
}

/* ── Swipe táctil ── */
let touchStartY = 0;
document.getElementById("book").addEventListener("touchstart", (e) => {
    touchStartY = e.touches[0].clientY;
}, { passive: true });

document.getElementById("book").addEventListener("touchend", (e) => {
    const diff = touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(diff) > 55) {
        if (diff > 0) goNext();
        else goPrev();
    }
}, { passive: true });

/* ── Teclado (desktop) ── */
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") goNext();
    if (e.key === "ArrowLeft"  || e.key === "ArrowUp")   goPrev();
});

/* init() se llama desde index.html cuando el candado se desbloquea */