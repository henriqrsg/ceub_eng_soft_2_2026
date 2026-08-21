
const items      = document.querySelectorAll('.item');
const dots       = document.querySelectorAll('.dot');
const bgLayers   = document.querySelectorAll('.bg-layer');
const bigNum     = document.getElementById('bigNum');
const currentEl  = document.getElementById('current');
const prevBtn    = document.getElementById('prev');
const nextBtn    = document.getElementById('next');
const progressFill = document.querySelector('.progress-fill');

const total = items.length;
let active = 0;
let isAnimating = false;
let autoplayTimer = null;

const AUTOPLAY_DELAY = 5000;

/* ─── Formata número com zero à esquerda ─── */
function pad(n) {
    return String(n + 1).padStart(2, '0');
}

/* ─── Vai para um slide específico ─── */
function goTo(index, direction = 'next') {
    if (isAnimating || index === active) return;
    isAnimating = true;

    const prevIndex = active;
    const nextIndex = index;

    /* Sai o atual */
    const exitClass = direction === 'next' ? 'exit-left' : 'exit-right';
    items[prevIndex].classList.remove('active');
    items[prevIndex].classList.add(exitClass);

    /* Posiciona o próximo fora da tela */
    items[nextIndex].style.transition = 'none';
    items[nextIndex].style.transform = direction === 'next' ? 'translateX(100vw)' : 'translateX(-100vw)';
    items[nextIndex].style.opacity = '0';

    /* Força reflow */
    items[nextIndex].getBoundingClientRect();

    /* Remove transition override e ativa */
    items[nextIndex].style.transition = '';
    items[nextIndex].style.transform = '';
    items[nextIndex].style.opacity = '';
    items[nextIndex].classList.add('active');

    /* Troca o background */
    bgLayers[prevIndex].classList.remove('active');
    bgLayers[nextIndex].classList.add('active');

    /* Atualiza número, contador e barra */
    active = nextIndex;
    updateUI();

    /* Atualiza dots */
    dots.forEach(d => d.classList.remove('active'));
    dots[active].classList.add('active');

    /* Limpa classe de saída após a animação */
    const TRANSITION_MS = 720;
    setTimeout(() => {
        items[prevIndex].classList.remove(exitClass);
        isAnimating = false;
    }, TRANSITION_MS);

    /* Reinicia autoplay */
    resetAutoplay();
}

/* ─── Atualiza UI numérica e barra ─── */
function updateUI() {
    /* Pisca o número atual */
    currentEl.style.opacity = '0';
    setTimeout(() => {
        currentEl.textContent = pad(active);
        currentEl.style.opacity = '1';
        currentEl.style.transition = 'opacity 0.2s';
    }, 120);

    bigNum.textContent = pad(active);

    /* Barra de progresso */
    const pct = ((active + 1) / total) * 100;
    progressFill.style.width = pct + '%';
}

/* ─── Próximo / Anterior ─── */
function next() {
    const nextIndex = (active + 1) % total;
    goTo(nextIndex, 'next');
}

function prev() {
    const prevIndex = (active - 1 + total) % total;
    goTo(prevIndex, 'prev');
}

/* ─── Botões ─── */
nextBtn.addEventListener('click', next);
prevBtn.addEventListener('click', prev);

/* ─── Dots ─── */
dots.forEach(dot => {
    dot.addEventListener('click', () => {
        const target = parseInt(dot.dataset.dot);
        const dir = target > active ? 'next' : 'prev';
        goTo(target, dir);
    });
});

/* ─── Teclado ─── */
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next();
    if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   prev();
});

/* ─── Swipe Touch ─── */
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
        dx < 0 ? next() : prev();
    }
}, { passive: true });

/* ─── Autoplay ─── */
function startAutoplay() {
    autoplayTimer = setTimeout(() => {
        next();
    }, AUTOPLAY_DELAY);
}

function resetAutoplay() {
    clearTimeout(autoplayTimer);
    startAutoplay();
}

/* ─── Pausa autoplay ao hover na section ─── */
const stage = document.querySelector('.stage');
stage.addEventListener('mouseenter', () => clearTimeout(autoplayTimer));
stage.addEventListener('mouseleave', () => startAutoplay());

/* ─── Init ─── */
updateUI();
startAutoplay();
