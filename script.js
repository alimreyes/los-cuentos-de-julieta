// ========================================
// Variables globales
// ========================================
let currentPage = 1;
const pages = document.querySelectorAll('.page');
const totalPages = pages.length;
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const currentPageSpan = document.getElementById('currentPage');
const totalPagesSpan = document.getElementById('totalPages');
const musicToggle = document.getElementById('musicToggle');
const backgroundMusic = document.getElementById('backgroundMusic');

// ========================================
// Inicialización
// ========================================
function init() {
    // Configurar total de páginas
    if (totalPagesSpan) {
        totalPagesSpan.textContent = totalPages;
    }
    
    // Actualizar UI inicial
    updateUI();
    
    // Event listeners para navegación
    if (prevBtn) {
        prevBtn.addEventListener('click', previousPage);
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', nextPage);
    }
    
    // Event listener para música
    if (musicToggle && backgroundMusic) {
        musicToggle.addEventListener('click', toggleMusic);
        
        // Si hay música, intentar reproducir (algunos navegadores bloquean autoplay)
        if (backgroundMusic.querySelector('source')) {
            backgroundMusic.volume = 0.3; // Volumen bajo por defecto
        }
    }
    
    // Navegación con teclado (flechas)
    document.addEventListener('keydown', handleKeyboard);
    
    // Soporte para gestos táctiles (swipe)
    let touchStartX = 0;
    let touchEndX = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, false);
    
    document.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, false);
    
    function handleSwipe() {
        const swipeThreshold = 50;
        if (touchEndX < touchStartX - swipeThreshold) {
            // Swipe izquierda - siguiente página
            nextPage();
        }
        if (touchEndX > touchStartX + swipeThreshold) {
            // Swipe derecha - página anterior
            previousPage();
        }
    }
}

// ========================================
// Navegación entre páginas
// ========================================
function showPage(pageNumber) {
    // Ocultar todas las páginas
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    // Mostrar página actual
    const targetPage = document.querySelector(`[data-page="${pageNumber}"]`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    currentPage = pageNumber;
    updateUI();
}

function nextPage() {
    if (currentPage < totalPages) {
        showPage(currentPage + 1);
        playPageFlipSound();
    }
}

function previousPage() {
    if (currentPage > 1) {
        showPage(currentPage - 1);
        playPageFlipSound();
    }
}

function updateUI() {
    // Actualizar número de página
    if (currentPageSpan) {
        currentPageSpan.textContent = currentPage;
    }
    
    // Deshabilitar/habilitar botones
    if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
    }
    
    if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages;
    }
}

// ========================================
// Control de música
// ========================================
function toggleMusic() {
    if (backgroundMusic.paused) {
        backgroundMusic.play().catch(err => {
            console.log('No se pudo reproducir la música:', err);
        });
        musicToggle.classList.remove('muted');
    } else {
        backgroundMusic.pause();
        musicToggle.classList.add('muted');
    }
}

// ========================================
// Sonido de pasar página
// ========================================
function playPageFlipSound() {
    try {
        // Crear contexto de audio
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        // Conectar nodos
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Configurar sonido de "página girando"
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 0.15);
        
        // Configurar volumen con fade out
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
        
        // Reproducir sonido
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.15);
    } catch (e) {
        // Si hay error con Audio API, usar método alternativo
        console.log('Audio Web API no disponible');
    }
}

// ========================================
// Navegación con teclado
// ========================================
function handleKeyboard(e) {
    switch(e.key) {
        case 'ArrowRight':
            nextPage();
            break;
        case 'ArrowLeft':
            previousPage();
            break;
    }
}

// ========================================
// Animaciones adicionales
// ========================================
function addStarAnimation() {
    const stars = ['⭐', '✨', '🌟', '💫', '🌠'];
    
    setInterval(() => {
        const star = document.createElement('div');
        star.textContent = stars[Math.floor(Math.random() * stars.length)];
        star.style.position = 'fixed';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = '-50px';
        star.style.fontSize = (Math.random() * 30 + 20) + 'px';
        star.style.opacity = '0';
        star.style.transition = 'all 3s ease-out';
        star.style.pointerEvents = 'none';
        star.style.zIndex = '0';
        
        document.body.appendChild(star);
        
        setTimeout(() => {
            star.style.top = '100vh';
            star.style.opacity = '1';
        }, 10);
        
        setTimeout(() => {
            star.remove();
        }, 3000);
    }, 2000);
}

// ========================================
// Guardar progreso (localStorage)
// ========================================
function saveProgress() {
    localStorage.setItem('julieta-cuento1-page', currentPage);
}

function loadProgress() {
    const savedPage = localStorage.getItem('julieta-cuento1-page');
    if (savedPage) {
        const pageNum = parseInt(savedPage);
        if (pageNum >= 1 && pageNum <= totalPages) {
            showPage(pageNum);
        }
    }
}

// ========================================
// Ejecutar cuando el DOM esté listo
// ========================================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Cargar progreso guardado (opcional)
// Descomentar si quieres que recuerde en qué página quedó
// loadProgress();

// Animación de estrellas (opcional)
// Descomentar si quieres estrellas cayendo
// addStarAnimation();

// Guardar progreso al cambiar de página
window.addEventListener('beforeunload', saveProgress);
