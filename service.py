"""
Asisí Luxury Stay - Backend Service
Flask application serving the landing page and handling reservations/contact
"""

from flask import Flask, render_template_string, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import os
import json
import smtplib
from email.message import EmailMessage
from datetime import datetime
from pathlib import Path

app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app, resources={r"/api/*": {"origins": "*"}})

MAIL_SERVER = os.environ.get('MAIL_SERVER', 'smtp.gmail.com')
MAIL_PORT = int(os.environ.get('MAIL_PORT', '587'))
MAIL_USERNAME = os.environ.get('MAIL_USERNAME', '')
MAIL_PASSWORD = os.environ.get('MAIL_PASSWORD', '')
MAIL_USE_TLS = os.environ.get('MAIL_USE_TLS', 'True').lower() in ('true', '1', 'yes')
MAIL_USE_SSL = os.environ.get('MAIL_USE_SSL', 'False').lower() in ('true', '1', 'yes')
MAIL_FROM = os.environ.get('MAIL_FROM', MAIL_USERNAME or 'no-reply@asisiluxurystay.com')
MAIL_TO = 'asisiluxurystay@gmail.com'


def send_contact_email(contact):
    if not MAIL_USERNAME or not MAIL_PASSWORD:
        app.logger.warning('SMTP credentials are not configured; email will not be sent.')
        return False

    message = EmailMessage()
    message['Subject'] = f"Nueva consulta de {contact['nombre']} - Asisí Luxury Stay"
    message['From'] = MAIL_FROM
    message['To'] = MAIL_TO
    message.set_content(
        f"Nombre: {contact['nombre']}\n"
        f"Email: {contact['email']}\n"
        f"Mensaje:\n{contact['mensaje']}\n\n"
        f"IP: {contact.get('ip', 'n/a')}\n"
        f"Fecha: {contact.get('timestamp')}\n"
    )

    try:
        if MAIL_USE_SSL:
            with smtplib.SMTP_SSL(MAIL_SERVER, MAIL_PORT, timeout=10) as smtp:
                smtp.login(MAIL_USERNAME, MAIL_PASSWORD)
                smtp.send_message(message)
        else:
            with smtplib.SMTP(MAIL_SERVER, MAIL_PORT, timeout=10) as smtp:
                if MAIL_USE_TLS:
                    smtp.starttls()
                smtp.login(MAIL_USERNAME, MAIL_PASSWORD)
                smtp.send_message(message)

        app.logger.info('Contact email sent successfully.')
        return True
    except Exception as exc:
        app.logger.error(f'Failed to send contact email: {exc}')
        return False

limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

DATA_DIR = Path(__file__).parent / 'data'
DATA_DIR.mkdir(exist_ok=True)

@app.route('/')
def index():
    """Serve the main landing page"""
    return send_from_directory('.', 'home.html')

@app.route('/<path:filename>')
def serve_static(filename):
    """Serve static files (CSS, JS, images)"""
    return send_from_directory('.', filename)

@app.route('/api/contact', methods=['POST'])
@limiter.limit("5 per hour")
def handle_contact():
    """Handle contact form submissions"""
    try:
        data = request.get_json()
        
        if not all(k in data for k in ['nombre', 'email', 'mensaje']):
            return jsonify({'error': 'Faltan campos requeridos'}), 400
        
        nombre = str(data['nombre']).strip()
        email = str(data['email']).strip()
        mensaje = str(data['mensaje']).strip()
        
        if not nombre or not email or not mensaje:
            return jsonify({'error': 'Los campos no pueden estar vacíos'}), 400
        
        if len(nombre) > 200 or len(email) > 200 or len(mensaje) > 2000:
            return jsonify({'error': 'Algunos campos exceden la longitud máxima'}), 400
        
        submission = {
            'timestamp': datetime.now().isoformat(),
            'nombre': nombre,
            'email': email,
            'mensaje': mensaje,
            'ip': get_remote_address()
        }
        
        # Save to JSON file
        submissions_file = DATA_DIR / 'submissions.json'
        submissions = []
        if submissions_file.exists():
            with open(submissions_file, 'r', encoding='utf-8') as f:
                submissions = json.load(f)
        
        submissions.append(submission)
        with open(submissions_file, 'w', encoding='utf-8') as f:
            json.dump(submissions, f, ensure_ascii=False, indent=2)
        
        # Send email notification if SMTP is configured
        email_sent = send_contact_email(submission)
        
        return jsonify({
            'success': True,
            'message': 'Tu consulta fue enviada. Te responderemos pronto.',
            'email_sent': email_sent
        }), 201
    
    except Exception as e:
        return jsonify({'error': 'Error al procesar tu solicitud'}), 500

@app.route('/api/availability', methods=['POST'])
@limiter.limit("10 per hour")
def check_availability():
    """Check room availability (mock implementation)"""
    try:
        data = request.get_json()
        check_in = data.get('checkin')
        check_out = data.get('checkout')
        
        if not check_in or not check_out:
            return jsonify({'error': 'Faltan fechas'}), 400
        
        # Mock availability data
        available_rooms = {
            'Suite Premium': 2,
            'Habitación Deluxe': 3,
            'Family Loft': 1
        }
        
        return jsonify({
            'available': available_rooms,
            'checkin': check_in,
            'checkout': check_out
        }), 200
    
    except Exception as e:
        return jsonify({'error': 'Error al verificar disponibilidad'}), 500

@app.route('/api/reservations', methods=['POST'])
@limiter.limit("3 per hour")
def create_reservation():
    """Create a new reservation"""
    try:
        data = request.get_json()
        
        required = ['nombre', 'email', 'telefono', 'checkin', 'checkout', 'habitacion', 'huespedes']
        if not all(k in data for k in required):
            return jsonify({'error': 'Faltan campos requeridos'}), 400
        
        reservation = {
            'id': f"RES-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            'timestamp': datetime.now().isoformat(),
            'nombre': str(data['nombre']).strip(),
            'email': str(data['email']).strip(),
            'telefono': str(data['telefono']).strip(),
            'checkin': data['checkin'],
            'checkout': data['checkout'],
            'habitacion': data['habitacion'],
            'huespedes': data['huespedes'],
            'status': 'pendiente'
        }
        
        reservations_file = DATA_DIR / 'reservations.json'
        reservations = []
        if reservations_file.exists():
            with open(reservations_file, 'r', encoding='utf-8') as f:
                reservations = json.load(f)
        
        reservations.append(reservation)
        with open(reservations_file, 'w', encoding='utf-8') as f:
            json.dump(reservations, f, ensure_ascii=False, indent=2)
        
        return jsonify({
            'success': True,
            'reservation_id': reservation['id'],
            'message': f"Reserva creada. ID: {reservation['id']}"
        }), 201
    
    except Exception as e:
        return jsonify({'error': 'Error al crear la reserva'}), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'timestamp': datetime.now().isoformat()}), 200

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'No encontrado'}), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({'error': 'Error interno del servidor'}), 500

if __name__ == '__main__':
    # Development server
    app.run(debug=True, host='127.0.0.1', port=5000)
