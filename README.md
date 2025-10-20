# 🚗 Sistema de Alerta contra Microsueños

Un sistema web completo que utiliza inteligencia artificial para detectar microsueños en conductores y activar alarmas de seguridad en tiempo real.

## 🌟 Características

- **Detección en tiempo real**: Análisis continuo del estado de alerta del conductor
- **Interfaz moderna**: Diseño responsivo y atractivo con animaciones suaves
- **Sistema de alarmas**: Alertas sonoras y visuales cuando se detecta somnolencia
- **Integración con Teachable Machine**: Compatible con modelos entrenados de Google
- **Compatible con móviles**: Funciona en dispositivos móviles y tablets
- **Sonido sintético**: Genera alarmas sonoras incluso sin archivos de audio

## 📁 Estructura del Proyecto

```
├── index.html          # Página principal
├── style.css           # Estilos y animaciones
├── script.js           # Lógica de detección y alarmas
├── generate_alarm.html # Generador de sonido de alarma
└── README.md          # Este archivo
```

## 🚀 Instalación y Uso

### Opción 1: Uso Directo
1. Descarga todos los archivos en una carpeta
2. Abre `index.html` en un navegador web moderno
3. Permite el acceso a la cámara cuando se solicite
4. Haz clic en "Iniciar Cámara" para comenzar la detección

### Opción 2: Servidor Local
```bash
# Si tienes Python instalado
python -m http.server 8000

# Si tienes Node.js instalado
npx http-server

# Luego abre http://localhost:8000 en tu navegador
```

## 🤖 Configuración del Modelo Teachable Machine

### Paso 1: Entrenar tu Modelo
1. Ve a [Teachable Machine](https://teachablemachine.withgoogle.com/)
2. Selecciona "Image Project"
3. Crea dos clases: "Despierto" y "Dormido"
4. Sube imágenes de ejemplo para cada clase
5. Entrena el modelo

### Paso 2: Exportar el Modelo
1. Haz clic en "Export Model"
2. Selecciona "TensorFlow.js" -> "Download"
3. Extrae el archivo ZIP descargado
4. Sube los archivos a tu servidor web

### Paso 3: Configurar la URL del Modelo
En `script.js`, reemplaza la línea:
```javascript
const MODEL_URL = 'https://teachablemachine.withgoogle.com/models/YOUR_MODEL_ID/';
```

Con la URL de tu modelo exportado:
```javascript
const MODEL_URL = './model/'; // Ruta a tu modelo exportado
```

## ⚙️ Configuración Avanzada

### Ajustar Sensibilidad
Modifica el umbral de confianza en `script.js`:
```javascript
const PREDICTION_THRESHOLD = 0.7; // Valores entre 0.5 y 0.9
```

### Personalizar Alarmas
- **Sonido**: Reemplaza `alarm.mp3` con tu propio archivo de audio
- **Visual**: Modifica las animaciones en `style.css`
- **Duración**: Ajusta los intervalos de predicción en `script.js`

### Agregar más Estados
Puedes agregar estados adicionales como "Somnoliento" modificando:
```javascript
const STATES = {
    AWAKE: 'awake',
    SLEEPY: 'sleepy',
    DROWSY: 'drowsy',
    VERY_SLEEPY: 'very_sleepy' // Nuevo estado
};
```

## 🎨 Personalización Visual

### Colores
Modifica los colores principales en `style.css`:
```css
:root {
    --primary-color: #ffd700;    /* Amarillo principal */
    --alert-color: #f44336;      /* Rojo de alerta */
    --background: #1a1a2e;       /* Fondo oscuro */
}
```

### Animaciones
Personaliza las animaciones de alerta:
```css
@keyframes alertPulse {
    0% { transform: scale(1); }
    100% { transform: scale(1.1); }
}
```

## 📱 Compatibilidad

- **Navegadores**: Chrome, Firefox, Safari, Edge (versiones modernas)
- **Dispositivos**: Desktop, tablet, móvil
- **Cámaras**: Webcam integrada o externa
- **Audio**: Altavoces o auriculares

## 🔧 Solución de Problemas

### La cámara no funciona
- Verifica que el navegador tenga permisos de cámara
- Asegúrate de usar HTTPS en producción
- Prueba con diferentes navegadores

### El modelo no carga
- Verifica que la URL del modelo sea correcta
- Asegúrate de que los archivos del modelo estén accesibles
- Revisa la consola del navegador para errores

### Las alarmas no suenan
- Verifica que el volumen del sistema esté activado
- Asegúrate de que el navegador permita audio automático
- Prueba el generador de sonido en `generate_alarm.html`

## 📊 Rendimiento

- **Frecuencia de predicción**: 10 FPS (100ms por predicción)
- **Uso de CPU**: Optimizado para dispositivos móviles
- **Memoria**: Gestión automática de recursos
- **Batería**: Optimizado para uso prolongado

## 🔒 Privacidad y Seguridad

- **Procesamiento local**: Todo el análisis se realiza en el dispositivo
- **Sin envío de datos**: Las imágenes no se transmiten a servidores externos
- **Código abierto**: Puedes revisar y modificar el código libremente

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Puedes:
- Reportar errores
- Sugerir nuevas características
- Mejorar la documentación
- Optimizar el rendimiento

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 🆘 Soporte

Si tienes problemas o preguntas:
1. Revisa la sección de solución de problemas
2. Verifica la consola del navegador para errores
3. Asegúrate de que todos los archivos estén en la misma carpeta

---

**⚠️ Descargo de responsabilidad**: Este sistema es una herramienta de ayuda y no reemplaza la responsabilidad del conductor. Siempre mantén la atención completa mientras conduces.
