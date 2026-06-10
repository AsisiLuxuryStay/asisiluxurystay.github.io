// Carousel functionality
const tabs = document.querySelectorAll('.carousel-tab');
const slides = document.querySelectorAll('.carousel-slide');

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.target;

    tabs.forEach((button) => button.classList.toggle('active', button === tab));
    slides.forEach((slide) => slide.classList.toggle('active', slide.id === target));
  });
});

// Contact and reservation form submission
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const reservationForm = document.getElementById('reservationForm');
const reservationStatus = document.getElementById('reservationStatus');
const reservationCart = document.getElementById('reservationCart');
const cartDetails = document.getElementById('cartDetails');
const checkoutButton = document.getElementById('checkoutButton');
const calendarGrid = document.getElementById('calendarGrid');
const checkinInput = document.getElementById('checkin');
const checkoutInput = document.getElementById('checkout');

let currentMonth = new Date();

function formatMonth(month, year) {
  return new Date(year, month, 1).toLocaleDateString('es-ES', { month: 'long' });
}

function renderCalendar() {
  if (!calendarGrid) return;

  calendarGrid.innerHTML = '';

  const monthContainer = document.createElement('div');
  monthContainer.className = 'calendar-month';

  const monthHeader = document.createElement('div');
  monthHeader.className = 'calendar-month-header';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'calendar-nav-btn';
  prevBtn.textContent = '←';
  prevBtn.addEventListener('click', () => {
    currentMonth.setMonth(currentMonth.getMonth() - 1);
    renderCalendar();
  });

  const monthTitle = document.createElement('div');
  monthTitle.className = 'calendar-month-title';
  monthTitle.textContent = `${formatMonth(currentMonth.getMonth(), currentMonth.getFullYear())} ${currentMonth.getFullYear()}`;

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'calendar-nav-btn';
  nextBtn.textContent = '→';
  nextBtn.addEventListener('click', () => {
    currentMonth.setMonth(currentMonth.getMonth() + 1);
    renderCalendar();
  });

  monthHeader.appendChild(prevBtn);
  monthHeader.appendChild(monthTitle);
  monthHeader.appendChild(nextBtn);
  monthContainer.appendChild(monthHeader);

  const monthGrid = document.createElement('div');
  monthGrid.className = 'month-grid';

  ['D', 'L', 'M', 'M', 'J', 'V', 'S'].forEach((day) => {
    const label = document.createElement('div');
    label.className = 'month-day-label';
    label.textContent = day;
    monthGrid.appendChild(label);
  });

  const firstDayIndex = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  for (let empty = 0; empty < firstDayIndex; empty += 1) {
    monthGrid.appendChild(document.createElement('div'));
  }

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'month-day available';
    cell.textContent = day;
    cell.dataset.date = date.toISOString().slice(0, 10);
    cell.addEventListener('click', () => selectDate(date));
    monthGrid.appendChild(cell);
  }

  monthContainer.appendChild(monthGrid);
  calendarGrid.appendChild(monthContainer);
}

function selectDate(date) {
  const formatted = date.toISOString().slice(0, 10);
  const checkinDate = checkinInput?.value ? new Date(checkinInput.value + 'T00:00:00') : null;

  if (!checkinInput || !checkoutInput) return;

  if (!checkinInput.value || (checkinDate && date < checkinDate)) {
    checkinInput.value = formatted;
    if (checkoutInput.value) checkoutInput.value = '';
    return;
  }

  if (!checkoutInput.value || date > checkinDate) {
    checkoutInput.value = formatted;
  }
}

if (calendarGrid) {
  renderCalendar();
}

function showReservationCart(details) {
  if (!reservationCart || !cartDetails || !checkoutButton) return;
  cartDetails.textContent = details;
  reservationCart.hidden = false;
checkoutButton.onclick = () => {
    // En esta demo no se realiza cobro real.
    // Si querés avanzar sin mostrar alert, se puede ocultar el carrito o redirigir.
    // return window.location.href = 'https://tu-url-de-pago.com';
    alert('Simulación de pago: será dirigido al método seleccionado.');
  };
}

if (reservationForm) {
  reservationForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nombre = document.getElementById('res-nombre').value.trim();
    const email = document.getElementById('res-email').value.trim();
    const checkin = checkinInput?.value || '';
    const checkout = checkoutInput?.value || '';
    const habitacion = document.getElementById('habitacion').value;
    const huespedes = document.getElementById('huespedes').value;
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value;

    if (!nombre || !email || !checkin || !checkout || !paymentMethod) {
      reservationStatus.textContent = 'Por favor completa todos los campos obligatorios.';
      reservationStatus.style.display = 'block';
      reservationStatus.style.background = 'rgba(244, 67, 54, 0.15)';
      reservationStatus.style.color = '#F44336';
      reservationStatus.style.borderLeft = '3px solid #F44336';
      return;
    }

    reservationStatus.textContent = 'Reserva lista. Revisa el carrito de pago.';
    reservationStatus.style.display = 'block';
    reservationStatus.style.background = 'rgba(76, 175, 80, 0.15)';
    reservationStatus.style.color = '#4CAF50';
    reservationStatus.style.borderLeft = '3px solid #4CAF50';

    showReservationCart(`Reserva del ${checkin} al ${checkout} · ${habitacion} · ${huespedes} huésped(es) · Pago: ${paymentMethod}`);
  });
}

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const mensaje = document.getElementById('mensaje').value.trim();

    if (!nombre || !email || !mensaje) {
      showStatus('Por favor completa todos los campos', 'error');
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ nombre, email, mensaje })
      });

      const data = await response.json();

      if (response.ok) {
        showStatus(data.message || 'Consulta enviada exitosamente', 'success');
        contactForm.reset();
      } else {
        showStatus(data.error || 'Error al enviar la consulta', 'error');
      }
    } catch (error) {
      showStatus('Error de conexión. Intenta nuevamente.', 'error');
      console.error('Form submission error:', error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar consulta';
    }
  });
}

function showStatus(message, type) {
  if (!formStatus) return;

  formStatus.textContent = message;
  formStatus.style.display = 'block';

  if (type === 'success') {
    formStatus.style.background = 'rgba(76, 175, 80, 0.15)';
    formStatus.style.color = '#4CAF50';
    formStatus.style.borderLeft = '3px solid #4CAF50';
  } else {
    formStatus.style.background = 'rgba(244, 67, 54, 0.15)';
    formStatus.style.color = '#F44336';
    formStatus.style.borderLeft = '3px solid #F44336';
  }

  if (type === 'success') {
    setTimeout(() => {
      formStatus.style.display = 'none';
    }, 5000);
  }
}
