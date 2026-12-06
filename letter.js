/* ══════════════════════════════
   CARTA FINAL + CIERRE CON PAPEL ARRUGADO
══════════════════════════════ */
const sceneEl    = document.getElementById("scene");
const bookEl     = document.getElementById("book");
const letterEl   = document.getElementById("letter");
const letterCard = document.getElementById("letterCard");
const letterFade = document.getElementById("letterFade");
const crumpleFx  = document.getElementById("crumple-fx");
let closingLetter = false;

/* degradado "hay más abajo": se oculta al llegar al final */
function updateLetterFade() {
    const atEnd = letterCard.scrollTop + letterCard.clientHeight >= letterCard.scrollHeight - 12;
    letterFade.classList.toggle("hide", atEnd);
}
letterCard.addEventListener("scroll", updateLetterFade, { passive: true });

/* ── Abrir: el libro desaparece y aparece la carta ── */
function openLetter() {
    if (inLetter) return;
    inLetter = true;
    bookEl.classList.add("book-out");
    setTimeout(() => {
        bookEl.style.display = "none";
        bookEl.classList.remove("book-out");
        letterEl.classList.add("show");
        letterEl.setAttribute("aria-hidden", "false");
        letterCard.scrollTop = 0;
        updateLetterFade();
    }, 520);
}

/* ── Fotogramas del arrugado (recorte irregular que se vuelve bolita) ── */
function crumpleKeyframes() {
    const w = window.innerWidth, h = window.innerHeight, m = Math.min(w, h);
    const sx = m / w, sy = m / h;          /* para que la bolita quede redonda */
    const N  = 16;
    const j1 = [ .9,-.6, .3,-1 , .7, .2,-.8, 1 ,-.4, .6,-.9, .1, .8,-.3, .5,-.7];
    const j2 = [ .5,-.9, .8, .2,-.6, 1 ,-.2, .7,-.8, .4, .9,-.5, .3,-1 , .6,-.1];

    const rect = (i) => {                  /* puntos sobre el borde del rectángulo */
        const p = i / N * 4, e = Math.floor(p), f = p - e;
        return [[f*100, 0], [100, f*100], [100 - f*100, 100], [0, 100 - f*100]][e];
    };
    const ball = (i) => {                  /* puntos sobre una bolita irregular */
        const a = (-135 + i * 22.5) * Math.PI / 180, r = 30 + 6 * j2[i];
        return [50 + r * Math.cos(a) * sx, 50 + r * Math.sin(a) * sy];
    };
    const shape = (t, amp) => {
        const pts = [];
        for (let i = 0; i < N; i++) {
            const [rx, ry] = rect(i), [bx, by] = ball(i);
            const x = rx + (bx - rx) * t + j1[i] * amp;
            const y = ry + (by - ry) * t + j1[(i + 5) % N] * amp;
            pts.push(x.toFixed(1) + "% " + y.toFixed(1) + "%");
        }
        return "polygon(" + pts.join(",") + ")";
    };

    return [
        { offset: 0,    clipPath: shape(0,   0), transform: "translateY(0) scale(1) rotate(0deg)",          opacity: 1 },
        { offset: 0.28, clipPath: shape(0.18, 3), transform: "translateY(0) scale(0.95) rotate(1.5deg)",    opacity: 1 },
        { offset: 0.55, clipPath: shape(0.55, 4), transform: "translateY(0) scale(0.72) rotate(-7deg)",     opacity: 1 },
        { offset: 0.8,  clipPath: shape(0.9,  2), transform: "translateY(2vh) scale(0.45) rotate(18deg)",   opacity: 1 },
        { offset: 0.92, clipPath: shape(1,    0), transform: "translateY(6vh) scale(0.28) rotate(34deg)",   opacity: 1 },
        { offset: 1,    clipPath: shape(1,    0), transform: "translateY(14vh) scale(0.1) rotate(60deg)",   opacity: 0 }
    ];
}

/* ── Cerrar: todo se arruga como papel y vuelve el candado ── */
function closeLetter() {
    if (closingLetter) return null;
    closingLetter = true;

    showLockAgain();                       /* el candado se prepara debajo */

    const DURATION = 1700;
    const anim = sceneEl.animate(crumpleKeyframes(), { duration: DURATION, easing: "ease-in-out", fill: "forwards" });
    const fx   = crumpleFx.animate(
        [{ opacity: 0 }, { opacity: 0.85, offset: 0.55 }, { opacity: 0.95 }],
        { duration: DURATION, fill: "forwards" }
    );

    anim.onfinish = () => {
        /* reiniciar todo para la próxima vez */
        letterEl.classList.remove("show");
        letterEl.setAttribute("aria-hidden", "true");
        letterCard.scrollTop = 0;
        bookEl.style.display = "none";
        const bg = document.getElementById("bg-music");
        if (bg) { bg.pause(); bg.currentTime = 0; }
        if (typeof init === "function") init();
        lockReady();
        anim.cancel();
        fx.cancel();
        closingLetter = false;
    };
    return anim;
}

document.getElementById("closeLetter").addEventListener("click", closeLetter);
