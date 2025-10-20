// Variables globales
let video = null;
let canvas = null;
let ctx = null;
let model = null;
let isVideoActive = false;
let isAlarmActive = false;
let predictionInterval = null;

// Elementos del DOM
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const videoElement = document.getElementById('video');
const canvasElement = document.getElementById('canvas');
const statusDisplay = document.getElementById('statusDisplay');
const confidenceDisplay = document.getElementById('confidence');
const alertVisual = document.getElementById('alertVisual');
const alarmSound = document.getElementById('alarmSound');

// Configuración del modelo Teachable Machine
const MODEL_URL = 'https://teachablemachine.withgoogle.com/models/YOUR_MODEL_ID/'; // Reemplazar con tu modelo
const PREDICTION_THRESHOLD = 0.7; // Umbral de confianza para activar alarma

// Estados del conductor
const STATES = {
    AWAKE: 'awake',
    SLEEPY: 'sleepy', 
    DROWSY: 'drowsy'
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    setupEventListeners();
    createBeepSound(); // Crear sonido de alarma sintético
    console.log('Sistema de Alerta contra Microsueños inicializado');
});

function initializeElements() {
    video = videoElement;
    canvas = canvasElement;
    ctx = canvas.getContext('2d');
    
    // Configurar audio para alarma
    if (alarmSound) {
        alarmSound.volume = 0.7;
    }
}

function setupEventListeners() {
    startBtn.addEventListener('click', startCamera);
    stopBtn.addEventListener('click', stopCamera);
    
    // Manejar errores de video
    video.addEventListener('error', handleVideoError);
    video.addEventListener('loadeddata', onVideoLoaded);
}

// Funciones de control de cámara
async function startCamera() {
    try {
        console.log('Iniciando cámara...');
        
        // Solicitar acceso a la cámara
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            },
            audio: false
        });
        
        video.srcObject = stream;
        isVideoActive = true;
        
        // Actualizar botones
        startBtn.disabled = true;
        stopBtn.disabled = false;
        
        console.log('Cámara iniciada correctamente');
        
        // Cargar modelo después de iniciar video
        await loadModel();
        
    } catch (error) {
        console.error('Error al acceder a la cámara:', error);
        showError('No se pudo acceder a la cámara. Verifica los permisos.');
    }
}

function stopCamera() {
    console.log('Deteniendo cámara...');
    
    // Detener stream de video
    if (video.srcObject) {
        const tracks = video.srcObject.getTracks();
        tracks.forEach(track => track.stop());
        video.srcObject = null;
    }
    
    // Detener predicciones
    if (predictionInterval) {
        clearInterval(predictionInterval);
        predictionInterval = null;
    }
    
    // Resetear estado
    isVideoActive = false;
    updateStatus(STATES.AWAKE, 0);
    
    // Actualizar botones
    startBtn.disabled = false;
    stopBtn.disabled = true;
    
    // Detener alarma si está activa
    stopAlarm();
    
    console.log('Cámara detenida');
}

// Funciones del modelo Teachable Machine
async function loadModel() {
    try {
        console.log('Cargando modelo Teachable Machine...');
        
        // Para este ejemplo, usaremos un modelo simulado
        // En un caso real, reemplaza esto con tu modelo entrenado
        model = await createSimulatedModel();
        
        console.log('Modelo cargado correctamente');
        
        // Iniciar predicciones
        startPredictions();
        
    } catch (error) {
        console.error('Error al cargar el modelo:', error);
        showError('Error al cargar el modelo de IA. Usando modo simulación.');
        
        // Usar modelo simulado como fallback
        model = await createSimulatedModel();
        startPredictions();
    }
}

// Modelo simulado para demostración
async function createSimulatedModel() {
    return {
        predict: async function(imageElement) {
            // Simulación de predicciones basada en análisis de imagen
            const predictions = await simulatePrediction(imageElement);
            return predictions;
        }
    };
}

async function simulatePrediction(imageElement) {
    // Análisis básico de la imagen para simular detección
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = imageElement.width;
    canvas.height = imageElement.height;
    ctx.drawImage(imageElement, 0, 0);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Análisis simple de píxeles (simulación)
    let eyeAreaBrightness = 0;
    let pixelCount = 0;
    
    // Analizar área central superior (donde estarían los ojos)
    const centerX = canvas.width / 2;
    const centerY = canvas.height * 0.3;
    const areaSize = Math.min(canvas.width, canvas.height) * 0.2;
    
    for (let x = centerX - areaSize; x < centerX + areaSize; x++) {
        for (let y = centerY - areaSize; y < centerY + areaSize; y++) {
            if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) {
                const index = (y * canvas.width + x) * 4;
                const brightness = (data[index] + data[index + 1] + data[index + 2]) / 3;
                eyeAreaBrightness += brightness;
                pixelCount++;
            }
        }
    }
    
    const avgBrightness = eyeAreaBrightness / pixelCount;
    
    // Simular predicciones basadas en brillo promedio
    const awakeConfidence = Math.max(0.1, 1 - (avgBrightness / 255));
    const drowsyConfidence = Math.max(0.1, avgBrightness / 255);
    
    return [
        { className: 'Despierto', probability: awakeConfidence },
        { className: 'Dormido', probability: drowsyConfidence }
    ];
}

function startPredictions() {
    if (predictionInterval) {
        clearInterval(predictionInterval);
    }
    
    predictionInterval = setInterval(async () => {
        if (isVideoActive && model && video.videoWidth > 0) {
            await makePrediction();
        }
    }, 100); // Predicción cada 100ms
}

async function makePrediction() {
    try {
        // Ajustar tamaño del canvas al video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Dibujar frame actual en canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Hacer predicción
        const predictions = await model.predict(canvas);
        
        // Procesar resultados
        processPredictions(predictions);
        
    } catch (error) {
        console.error('Error en predicción:', error);
    }
}

function processPredictions(predictions) {
    if (!predictions || predictions.length === 0) return;
    
    // Encontrar la predicción con mayor confianza
    const bestPrediction = predictions.reduce((prev, current) => 
        prev.probability > current.probability ? prev : current
    );
    
    const confidence = bestPrediction.probability;
    const className = bestPrediction.className;
    
    // Actualizar confianza
    confidenceDisplay.textContent = `${Math.round(confidence * 100)}%`;
    
    // Determinar estado
    let state = STATES.AWAKE;
    
    if (className.toLowerCase().includes('dormido') || className.toLowerCase().includes('sleep')) {
        if (confidence > PREDICTION_THRESHOLD) {
            state = STATES.DROWSY;
        } else if (confidence > PREDICTION_THRESHOLD * 0.7) {
            state = STATES.SLEEPY;
        }
    }
    
    // Actualizar estado visual
    updateStatus(state, confidence);
    
    // Activar/desactivar alarma según el estado
    if (state === STATES.DROWSY && confidence > PREDICTION_THRESHOLD) {
        startAlarm();
    } else {
        stopAlarm();
    }
}

function updateStatus(state, confidence) {
    // Remover clases anteriores
    statusDisplay.classList.remove(STATES.AWAKE, STATES.SLEEPY, STATES.DROWSY);
    
    // Añadir nueva clase
    statusDisplay.classList.add(state);
    
    // Actualizar texto e icono
    const statusIcon = statusDisplay.querySelector('.status-icon');
    const statusText = statusDisplay.querySelector('.status-text');
    
    switch (state) {
        case STATES.AWAKE:
            statusIcon.textContent = '👁️';
            statusText.textContent = 'Despierto';
            break;
        case STATES.SLEEPY:
            statusIcon.textContent = '😴';
            statusText.textContent = 'Somnoliento';
            break;
        case STATES.DROWSY:
            statusIcon.textContent = '😵';
            statusText.textContent = 'Dormido';
            break;
    }
}

// Sistema de alarmas
function startAlarm() {
    if (isAlarmActive) return;
    
    console.log('Activando alarma...');
    isAlarmActive = true;
    
    // Mostrar alerta visual
    alertVisual.classList.remove('hidden');
    
    // Reproducir sonido de alarma
    playAlarmSound();
    
    // Vibración en dispositivos móviles
    if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 200]);
    }
}

function stopAlarm() {
    if (!isAlarmActive) return;
    
    console.log('Desactivando alarma...');
    isAlarmActive = false;
    
    // Ocultar alerta visual
    alertVisual.classList.add('hidden');
    
    // Detener sonido
    stopAlarmSound();
}

function playAlarmSound() {
    // Intentar reproducir archivo de audio
    if (alarmSound && alarmSound.src) {
        alarmSound.currentTime = 0;
        alarmSound.play().catch(error => {
            console.warn('No se pudo reproducir archivo de audio:', error);
            // Fallback a beep sintético
            createBeepSound();
        });
    } else {
        // Usar beep sintético
        createBeepSound();
    }
}

function stopAlarmSound() {
    if (alarmSound) {
        alarmSound.pause();
        alarmSound.currentTime = 0;
    }
}

// Crear sonido de alarma sintético
function createBeepSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
        
        // Repetir cada 0.6 segundos mientras la alarma esté activa
        if (isAlarmActive) {
            setTimeout(() => {
                if (isAlarmActive) {
                    createBeepSound();
                }
            }, 600);
        }
        
    } catch (error) {
        console.warn('No se pudo crear sonido sintético:', error);
    }
}

// Funciones de utilidad
function handleVideoError(error) {
    console.error('Error de video:', error);
    showError('Error en el video. Por favor, recarga la página.');
}

function onVideoLoaded() {
    console.log('Video cargado correctamente');
}

function showError(message) {
    // Crear elemento de error temporal
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f44336;
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        z-index: 1001;
        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        max-width: 300px;
    `;
    errorDiv.textContent = message;
    
    document.body.appendChild(errorDiv);
    
    // Remover después de 5 segundos
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 5000);
}

// Manejo de visibilidad de la página
document.addEventListener('visibilitychange', function() {
    if (document.hidden && isVideoActive) {
        console.log('Página oculta, pausando predicciones');
        if (predictionInterval) {
            clearInterval(predictionInterval);
        }
    } else if (!document.hidden && isVideoActive && !predictionInterval) {
        console.log('Página visible, reanudando predicciones');
        startPredictions();
    }
});

// Limpiar recursos al cerrar la página
window.addEventListener('beforeunload', function() {
    stopCamera();
});

console.log('Script de detección de microsueños cargado');
