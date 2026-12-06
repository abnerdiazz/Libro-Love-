/* ── CAMBIA AQUÍ tu fecha: día, mes y año (2 dígitos) ──
   Ejemplo: 14/02/25 → [14, 2, 25]                       */
const CORRECT_CODE = [25, 3, 25];   /* ← ajusta el AÑO si no es 25 */

/* rangos de cada rueda: día 1-31, mes 1-12, año 0-99 */
const RANGES  = [ [1,31], [1,12], [0,99] ];
let digits    = [1, 1, 25];          /* valores iniciales: 01 / 01 / 25 */
const pad     = (n) => String(n).padStart(2, "0");
const dialDisplays = [0,1,2].map(i => document.getElementById("d" + i));

function updateDial(i) {
    const el = dialDisplays[i];
    el.classList.remove("spin");
    void el.offsetWidth;
    el.classList.add("spin");
    el.textContent = pad(digits[i]);
}
function changeDigit(i, dir) {
    const [min, max] = RANGES[i];
    let v = digits[i] + dir;
    if (v > max) v = min;
    if (v < min) v = max;
    digits[i] = v;
    updateDial(i);
}

for (let i = 0; i < 3; i++) {
    const up = document.getElementById("up" + i);
    const dn = document.getElementById("dn" + i);
    up.addEventListener("click",    () => changeDigit(i, +1));
    dn.addEventListener("click",    () => changeDigit(i, -1));
    up.addEventListener("touchend", (e) => { e.preventDefault(); changeDigit(i,+1); }, { passive:false });
    dn.addEventListener("touchend", (e) => { e.preventDefault(); changeDigit(i,-1); }, { passive:false });
}

/* ── Volver a mostrar el candado (lo usa la carta al cerrarse) ── */
function showLockAgain() {
    const ls   = document.getElementById("lock-screen");
    const wrap = document.getElementById("lockWrap");
    digits = [1, 1, 25];
    dialDisplays.forEach((el, i) => { el.textContent = pad(digits[i]); });
    document.getElementById("lockError").classList.remove("visible");
    wrap.className = "lock-wrap";
    ls.classList.remove("hide");
    ls.classList.add("underlay");      /* queda DEBAJO de la escena mientras se arruga */
    ls.style.display = "flex";
}
function lockReady() {
    document.getElementById("lock-screen").classList.remove("underlay");
}

function tryUnlock() {
    const entered = digits.join("-");
    const wrap = document.getElementById("lockWrap");
    const err  = document.getElementById("lockError");

    if (entered === CORRECT_CODE.join("-")) {
        err.classList.remove("visible");
        /* iniciar música */
        document.getElementById("bg-music").play().catch(() => {});
        wrap.classList.add("open-anim");
        setTimeout(() => {
            const ls = document.getElementById("lock-screen");
            ls.classList.add("hide");
            setTimeout(() => {
                ls.style.display = "none";
                document.getElementById("book").style.display = "block";
                if (typeof init === "function") init();
            }, 650);
        }, 420);
    } else {
        err.classList.add("visible");
        wrap.classList.remove("shake");
        void wrap.offsetWidth;
        wrap.classList.add("shake");
        setTimeout(() => wrap.classList.remove("shake"), 500);
    }
}

document.getElementById("unlockBtn").addEventListener("click", tryUnlock);
document.getElementById("unlockBtn").addEventListener("touchend", (e) => { e.preventDefault(); tryUnlock(); }, { passive:false });

/* bloquear zoom */
document.addEventListener("touchstart", (e) => { if(e.touches.length > 1) e.preventDefault(); }, { passive:false });
let lastTap = 0;
document.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastTap < 300) e.preventDefault();
    lastTap = now;
}, { passive:false });
document.addEventListener("contextmenu", (e) => e.preventDefault());
