# Asisí Luxury Stay - Landing Page

Una página de inicio moderna y elegante para Asisí Luxury Stay con servicio backend integrado.

## 📁 Estructura del Proyecto

```
├── home.html              # Página principal
├── style.css              # Estilos externalizados
├── def.js                 # JavaScript (carousel + formularios)
├── hero.jsx               # Componente React del hero
├── service.py             # Backend Flask
├── requirements.txt       # Dependencias Python
└── data/                  # Carpeta para almacenar datos (se crea automáticamente)
    ├── submissions.json   # Consultas de contacto
    └── reservations.json  # Reservas
```

## 🚀 Instalación y Uso

### 1. Instalar dependencias
```bash
pip install -r requirements.txt
```

### 2. Ejecutar el servidor
```bash
python service.py
```

El servidor estará disponible en `http://localhost:5000`

## 📡 Endpoints API

### GET `/` 
Sirve la página principal (home.html)

### POST `/api/contact`
Maneja consultas del formulario de contacto.

**Parámetros:**
- `nombre` (string, requerido): Nombre del remitente
- `email` (string, requerido): Email del remitente  
- `mensaje` (string, requerido): Mensaje de consulta

**Respuesta:**
```json
{
  "success": true,
  "message": "Tu consulta fue enviada. Te responderemos pronto."
}
```

### POST `/api/availability`
Verifica disponibilidad de habitaciones.

**Parámetros:**
- `checkin` (string): Fecha de check-in (YYYY-MM-DD)
- `checkout` (string): Fecha de check-out (YYYY-MM-DD)

**Respuesta:**
```json
{
  "available": {
    "Suite Premium": 2,
    "Habitación Deluxe": 3,
    "Family Loft": 1
  },
  "checkin": "2026-06-15",
  "checkout": "2026-06-20"
}
```

### POST `/api/reservations`
Crea una nueva reserva.

**Parámetros:**
- `nombre` (string, requerido)
- `email` (string, requerido)
- `telefono` (string, requerido)
- `checkin` (string, requerido)
- `checkout` (string, requerido)
- `habitacion` (string, requerido)
- `huespedes` (number, requerido)

**Respuesta:**
```json
{
  "success": true,
  "reservation_id": "RES-20260610143022",
  "message": "Reserva creada. ID: RES-20260610143022"
}
```

### GET `/api/health`
Verifica el estado del servidor.

**Respuesta:**
```json
{
  "status": "ok",
  "timestamp": "2026-06-10T14:30:22.123456"
}
```

## 🔒 Seguridad

- **Content Security Policy (CSP)**: Implementado en home.html
- **Rate Limiting**: 
  - `/api/contact`: 5 solicitudes por hora
  - `/api/availability`: 10 solicitudes por hora
  - `/api/reservations`: 3 solicitudes por hora
- **CORS**: Habilitado para integración con otros dominios
- **Validación**: Todos los inputs son validados en el servidor

## 📱 Características de Frontend

- ✨ Diseño responsivo y moderno
- 🎠 Carrusel interactivo de experiencias
- 📝 Formulario de contacto con envío asincrónico
- 🎨 Tema oscuro elegante con acentos dorados
- ♿ Cumple con estándares de accesibilidad

## 🛠️ Stack Tecnológico

**Frontend:**
- HTML5
- CSS3 (con variables CSS)
- Vanilla JavaScript (ES6+)
- React (componentes disponibles)

**Backend:**
- Python 3.8+
- Flask
- Flask-CORS
- Flask-Limiter

## 📝 Notas

- Los datos se guardan en archivos JSON locales
- Para producción, considera usar una base de datos real
- Configura un servicio de emails para notificaciones
- Usa variables de entorno para configuración sensible

## 📄 Licencia

Proyecto privado de Asisí Luxury Stay - 2026
