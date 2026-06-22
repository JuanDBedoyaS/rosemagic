// ==========================================================================
// CONFIGURACIÓN E INICIALIZACIÓN
// ==========================================================================
const formContainer = document.getElementById('form-container');
const canvasContainer = document.getElementById('canvas-container');
const roseForm = document.getElementById('rose-form');
const canvas = document.getElementById('roseCanvas');
const ctx = canvas.getContext('2d');

const diploma = document.getElementById('diploma');
const dName = document.getElementById('diploma-name');
const dReason = document.getElementById('diploma-reason');
const dPoem = document.getElementById('diploma-poem');
const btnRestart = document.getElementById('btn-restart');

const heartFrame = document.getElementById('heart-frame');
const uploadedImg = document.getElementById('uploaded-img');
const diplomaUploadedImg = document.getElementById('diploma-uploaded-img'); 

const btnCloseDiploma = document.getElementById('btn-close-diploma');

// Instancia del audio cargado con bucle infinito nativo
const fireworkSound = new Audio('assets/fuegos-artificiales.mp3');
fireworkSound.volume = 0.5; 
fireworkSound.loop = true;  

let animationFrameId;
let animationState = 'idle'; 
let animationProgress = 0;
let fireworks = [];
let stateTimer = 0;          
let uploadedImageSrc = "";   
let isAudioPlaying = false; // Control para evitar que el audio se reproduzca en bucle infinito sobre sí mismo

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    positionHeartFrame(); 
}
window.addEventListener('resize', resizeCanvas);

function positionHeartFrame() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2 - 50; 
    heartFrame.style.left = `${centerX}px`;
    heartFrame.style.top = `${centerY}px`;
}

// Procesador de imagen
document.getElementById('partner-photo').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            uploadedImageSrc = event.target.result; 
        };
        reader.readAsDataURL(file);
    }
});

// Enviar Formulario
roseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!uploadedImageSrc) {
        alert("Por favor, selecciona una imagen para el detalle.");
        return;
    }
    
    dName.textContent = document.getElementById('partner-name').value;
    dReason.textContent = document.getElementById('reason').value;
    dPoem.textContent = document.getElementById('poem').value;
    
    uploadedImg.setAttribute('href', uploadedImageSrc);
    diplomaUploadedImg.setAttribute('href', uploadedImageSrc);
    
    formContainer.classList.add('hidden');
    canvasContainer.classList.remove('hidden');
    resizeCanvas();
    
    startAnimationSequence();
});

function startAnimationSequence() {
    animationState = 'stem'; 
    animationProgress = 0;
    stateTimer = 0;
    fireworks = [];
    isAudioPlaying = false;
    heartFrame.classList.remove('show-heart');
    diploma.classList.remove('show-diploma');
    animate();
}

// ==========================================================================
// LOOP PRINCIPAL DE RENDIMIENTO
// ==========================================================================
function animate() {
    if (animationState === 'fireworks' || animationState === 'diploma') {
        ctx.fillStyle = 'rgba(5, 5, 5, 0.15)'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2 - 50; 

    if (animationState === 'stem') {
        drawStem(centerX, centerY, animationProgress);
        animationProgress += 0.01;
        if (animationProgress >= 1) {
            animationState = 'rose';
            animationProgress = 0;
        }
    } 
    
    else if (animationState === 'rose') {
        drawStem(centerX, centerY, 1); 
        drawRose(centerX, centerY, animationProgress);
        animationProgress += 0.006; 
        if (animationProgress >= 1) {
            animationState = 'showPhoto';
            stateTimer = 0;
        }
    } 
    
    else if (animationState === 'showPhoto') {
        drawStem(centerX, centerY, 1);
        drawRose(centerX, centerY, 1);
        
        heartFrame.classList.add('show-heart');
        
        stateTimer += 1;
        if (stateTimer > 200) { 
            animationState = 'fireworks';
            createExplosion(centerX, centerY); 
            stateTimer = 0; 
        }
    }
    
    else if (animationState === 'fireworks') {
        drawStem(centerX, centerY, 1);
        drawRose(centerX, centerY, 1);
        handleFireworks();
        
        // CORRECCIÓN AUDIO: Se dispara una sola vez al entrar al estado de pirotecnia
        if (!isAudioPlaying) {
            fireworkSound.play().catch(err => console.log("Audio esperando permisos"));
            isAudioPlaying = true;
        }
        
        stateTimer += 1;

        if (Math.random() < 0.05 && stateTimer < 180) {
            const randomX = Math.random() * canvas.width;
            const randomY = Math.random() * (canvas.height * 0.6);
            createExplosion(randomX, randomY);
        }
        
        if (stateTimer > 220 && fireworks.length === 0) {
            animationState = 'diploma';
            heartFrame.classList.remove('show-heart'); 
            diploma.classList.add('show-diploma');
        }
    }
    
    else if (animationState === 'diploma') {
        drawStem(centerX, centerY, 1);
        drawRose(centerX, centerY, 1);
        handleFireworks();

        if (Math.random() < 0.03 && fireworks.length < 100) {
            const randomX = Math.random() * canvas.width;
            const randomY = Math.random() * (canvas.height * 0.6);
            createExplosion(randomX, randomY);
        }
    }

    animationFrameId = requestAnimationFrame(animate);
}

// ==========================================================================
// DIBUJO DEL TALLO Y LA ROSA GEOMÉTRICA (CORREGIDO RATIO FIJO)
// ==========================================================================
function drawStem(cx, cy, progress) {
    const startX = cx;
    const startY = canvas.height;
    
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#1b4332'; 
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    
    const currentY = startY - (startY - cy) * progress;
    ctx.lineTo(startX, currentY);
    ctx.stroke();

    if (progress > 0.5) {
        ctx.fillStyle = '#2d6a4f';
        ctx.beginPath();
        ctx.ellipse(cx - 22, startY - (startY - cy) * 0.4, 22, 9, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx + 22, startY - (startY - cy) * 0.5, 24, 10, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawRose(cx, cy, progress) {
    const maxIterations = Math.floor(700 * progress);
    
    ctx.save();
    ctx.translate(cx, cy);

    for (let i = 0; i < maxIterations; i++) {
        const theta = i * 0.1; 
        
        // CORRECCIÓN GEOMÉTRICA: Escala fija en píxeles reales para evitar deformaciones en móviles
        const baseRadius = Math.sqrt(i) * 5.2; 

        const r = baseRadius + Math.sin(theta * 5) * (baseRadius * 0.18);
        const x = r * Math.cos(theta);
        const y = r * Math.sin(theta);

        const red = Math.floor(140 + (i / maxIterations) * 115);
        const green = Math.floor(10 - (i / maxIterations) * 10);
        const blue = Math.floor(25 + (i / maxIterations) * 25);
        
        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        
        ctx.beginPath();
        ctx.arc(x, y, (baseRadius * 0.06) + 1.2, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

// ==========================================================================
// PARTÍCULAS
// ==========================================================================
function createExplosion(x, y) {
    const particleCount = 80;
    const colors = ['#ff4d6d', '#ff758f', '#ff8fa3', '#fff0f3', '#ffb3c1', '#7209b7', '#f72585'];

    for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;
        fireworks.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: Math.random() * 0.012 + 0.006,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function handleFireworks() {
    for (let i = fireworks.length - 1; i >= 0; i--) {
        const p = fireworks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05; 
        p.alpha -= p.decay; 

        if (p.alpha <= 0) {
            fireworks.splice(i, 1);
            continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// REINICIO
btnRestart.addEventListener('click', () => {
    cancelAnimationFrame(animationFrameId);
    fireworkSound.pause();
    location.reload(); 
});

// Ocultar Diploma
btnCloseDiploma.addEventListener('click', (e) => {
    if (e) e.stopPropagation();
    diploma.classList.remove('show-diploma');
    heartFrame.classList.add('show-heart'); 
});

// Mostrar Diploma dando clic al corazón flotante
heartFrame.addEventListener('click', (e) => {
    if (e) e.stopPropagation();
    if (animationState === 'diploma') {
        diploma.classList.add('show-diploma');
        heartFrame.classList.remove('show-heart'); 
    }
});