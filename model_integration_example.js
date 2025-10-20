/**
 * Ejemplo de integración con modelo real de Teachable Machine
 * 
 * INSTRUCCIONES:
 * 1. Entrena tu modelo en https://teachablemachine.withgoogle.com/
 * 2. Exporta como TensorFlow.js
 * 3. Sube los archivos del modelo a tu servidor
 * 4. Reemplaza el contenido de loadModel() en script.js con este código
 */

// Función para cargar modelo real de Teachable Machine
async function loadRealModel() {
    try {
        console.log('Cargando modelo real de Teachable Machine...');
        
        // URL de tu modelo exportado (ajusta esta ruta)
        const MODEL_URL = './model/';
        
        // Cargar el modelo usando TensorFlow.js
        model = await tf.loadLayersModel(MODEL_URL + 'model.json');
        
        // Cargar metadatos del modelo
        const metadata = await fetch(MODEL_URL + 'metadata.json')
            .then(response => response.json());
        
        console.log('Modelo cargado correctamente:', metadata);
        
        // Iniciar predicciones
        startPredictions();
        
        return model;
        
    } catch (error) {
        console.error('Error al cargar modelo real:', error);
        throw error;
    }
}

// Función para hacer predicciones con modelo real
async function makeRealPrediction() {
    try {
        if (!model || !video.videoWidth) return;
        
        // Ajustar tamaño del canvas
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Dibujar frame actual
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convertir imagen a tensor
        const imageTensor = tf.browser.fromPixels(canvas);
        
        // Redimensionar a las dimensiones esperadas por el modelo (ajusta según tu modelo)
        const resized = tf.image.resizeBilinear(imageTensor, [224, 224]);
        
        // Normalizar valores de píxeles (0-255 -> 0-1)
        const normalized = resized.div(255.0);
        
        // Añadir dimensión de batch
        const batched = normalized.expandDims(0);
        
        // Hacer predicción
        const predictions = await model.predict(batched);
        
        // Convertir a array
        const predictionsArray = await predictions.data();
        
        // Procesar resultados
        const results = [];
        for (let i = 0; i < predictionsArray.length; i++) {
            results.push({
                className: i === 0 ? 'Despierto' : 'Dormido', // Ajusta según tus clases
                probability: predictionsArray[i]
            });
        }
        
        // Limpiar tensores para liberar memoria
        imageTensor.dispose();
        resized.dispose();
        normalized.dispose();
        batched.dispose();
        predictions.dispose();
        
        // Procesar predicciones
        processPredictions(results);
        
    } catch (error) {
        console.error('Error en predicción real:', error);
    }
}

// Configuración específica para tu modelo
const MODEL_CONFIG = {
    // Dimensiones de entrada (ajusta según tu modelo)
    inputWidth: 224,
    inputHeight: 224,
    
    // Nombres de las clases (ajusta según tu modelo)
    classes: ['Despierto', 'Dormido'],
    
    // Umbral de confianza para activar alarma
    threshold: 0.7,
    
    // Intervalo de predicción en ms
    predictionInterval: 100
};

// Función de inicialización específica para modelo real
function initializeRealModel() {
    // Configurar TensorFlow.js
    tf.setBackend('webgl'); // Usar GPU si está disponible
    
    // Cargar modelo al iniciar
    loadRealModel().catch(error => {
        console.error('Error al inicializar modelo:', error);
        showError('Error al cargar el modelo de IA. Verifica que los archivos del modelo estén disponibles.');
    });
}

// Función para descargar modelo de ejemplo
function downloadModelTemplate() {
    // Crear estructura de archivos de ejemplo
    const modelTemplate = {
        'model.json': `{
            "format": "layers-model",
            "generatedBy": "tfjs-converter",
            "convertedBy": "Teachable Machine",
            "modelTopology": {
                "class_name": "Sequential",
                "config": {
                    "name": "sequential",
                    "layers": []
                }
            },
            "weightsManifest": []
        }`,
        'metadata.json': `{
            "tfjsVersion": "3.18.0",
            "tmVersion": "2.0.0",
            "packageVersion": "0.8.4",
            "modelName": "drowsiness-detection",
            "timeStamp": "2024-01-01T00:00:00.000Z",
            "userMetadata": {
                "classes": ["Despierto", "Dormido"],
                "totalSamples": 100
            }
        }`
    };
    
    console.log('Plantilla de modelo creada. Reemplaza estos archivos con tu modelo exportado de Teachable Machine.');
    return modelTemplate;
}

// Exportar funciones para uso global
window.loadRealModel = loadRealModel;
window.makeRealPrediction = makeRealPrediction;
window.initializeRealModel = initializeRealModel;
window.downloadModelTemplate = downloadModelTemplate;

console.log('Ejemplo de integración de modelo real cargado');
