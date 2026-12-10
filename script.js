/* ==========================================================================
   1. BASE DE DATOS INICIAL (ESPACIOS, SEDES Y RESERVAS EN LOCALSTORAGE)
   ========================================================================== */
const INITIAL_SPACES = [
  {
    id: 'SP-01',
    name: 'Sala Grupal Pacífico',
    district: 'San Miguel',
    type: 'Grupal',
    capacity: 6,
    outlets: 8,
    wifi: '600 Mbps Fibra',
    pricePerHour: 18,
    openHours: '07:00 - 23:00',
    availableSlots: ['08:00', '10:00', '14:00', '16:00', '19:00'],
    accent: 'blue',
    extras: 'Pizarra acrílica, TV HDMI y aire acondicionado'
  },
  {
    id: 'SP-02',
    name: 'Cabina Focus Miraflores',
    district: 'Miraflores',
    type: 'Individual',
    capacity: 1,
    outlets: 3,
    wifi: '600 Mbps Simétrico',
    pricePerHour: 10,
    openHours: '08:00 - 22:00',
    availableSlots: ['09:00', '11:00', '13:00', '15:00', '17:00'],
    accent: 'pink-accent',
    extras: 'Insonorización acústica, aro de luz para videollamadas'
  },
  {
    id: 'SP-03',
    name: 'Sala Colaborativa Primavera',
    district: 'Surco',
    type: 'Grupal',
    capacity: 8,
    outlets: 10,
    wifi: '800 Mbps Empresarial',
    pricePerHour: 22,
    openHours: '07:00 - 23:00',
    availableSlots: ['08:00', '11:00', '15:00', '18:00'],
    accent: 'yellow-accent',
    extras: 'Mesa amplia, 10 enchufes directos y dispensador de agua'
  },
  {
    id: 'SP-04',
    name: 'Cabina Ejecutivo San Miguel',
    district: 'San Miguel',
    type: 'Individual',
    capacity: 1,
    outlets: 4,
    wifi: '600 Mbps Fibra',
    pricePerHour: 9,
    openHours: '07:00 - 23:00',
    availableSlots: ['07:00', '10:00', '12:00', '16:00', '20:00'],
    accent: 'pink-accent',
    extras: 'Silla ergonómica, soporte de laptop y privacidad total'
  }
];

const SEDES_INFO = {
  'San Miguel': {
    title: 'Sede San Miguel - Av. La Marina 2450',
    hours: '🕒 Lunes a Domingo: 07:00 AM - 11:00 PM',
    desc: 'A 5 minutos de Plaza San Miguel. Zona segura con estacionamiento de bicicletas.'
  },
  'Miraflores': {
    title: 'Sede Miraflores - Av. José Larco 890',
    hours: '🕒 Lunes a Domingo: 08:00 AM - 10:00 PM',
    desc: 'A 2 cuadras del Parque Kennedy. Ideal para freelancers y reuniones ejecutivas.'
  },
  'Surco': {
    title: 'Sede Surco - Av. Primavera 1520',
    hours: '🕒 Lunes a Domingo: 07:00 AM - 11:00 PM',
    desc: 'Cerca a zonas universitarias. Salas amplias diseñadas para equipos de proyecto.'
  }
};

// Cargar o inicializar base de datos local
let dbSpaces = JSON.parse(localStorage.getItem('ss_spaces')) || INITIAL_SPACES;
let dbBookings = JSON.parse(localStorage.getItem('ss_bookings')) || [
  {
    code: 'SS-8421',
    userName: 'Andrea Mendoza',
    userRole: 'Estudiante',
    spaceId: 'SP-01',
    spaceName: 'Sala Grupal Pacífico',
    district: 'San Miguel',
    date: '2026-12-11',
    time: '10:00',
    hours: 2,
    people: 5,
    activity: 'Estudio grupal / Exposición',
    notes: 'Traemos 5 laptops, necesitamos todos los enchufes libres',
    total: 36,
    paymentMethod: 'Yape / Plin',
    status: 'Validada'
  }
];

let currentUser = JSON.parse(localStorage.getItem('ss_current_user')) || null;

function saveDatabase() {
  localStorage.setItem('ss_spaces', JSON.stringify(dbSpaces));
  localStorage.setItem('ss_bookings', JSON.stringify(dbBookings));
}

/* ==========================================================================
   2. NAVEGACIÓN ENTRE VISTAS Y ROLES DE USUARIO
   ========================================================================== */
function navigateTo(viewId) {
  document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.target === viewId);
  });

  if (viewId === 'view-spaces') renderSpaces();
  if (viewId === 'view-booking') populateBookingForm();
  if (viewId === 'view-client-dash') renderClientBookings();
  if (viewId === 'view-admin-dash') renderAdminDashboard();
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => navigateTo(btn.dataset.target));
});

function updateUIForUser() {
  const badge = document.getElementById('user-badge');
  const btnLogin = document.getElementById('btn-open-login');
  const btnLogout = document.getElementById('btn-logout');
  const navClient = document.getElementById('nav-my-bookings');
  const navAdmin = document.getElementById('nav-admin-dash');
  const guestFields = document.getElementById('guest-fields');

  if (!currentUser) {
    badge.textContent = 'Invitado';
    btnLogin.classList.remove('hidden');
    btnLogout.classList.add('hidden');
    navClient.classList.add('hidden');
    navAdmin.classList.add('hidden');
    guestFields.classList.remove('hidden');
    return;
  }

  badge.textContent = `${currentUser.name} (${currentUser.role})`;
  btnLogin.classList.add('hidden');
  btnLogout.classList.remove('hidden');
  guestFields.classList.add('hidden');

  if (currentUser.role === 'Administrador') {
    navAdmin.classList.remove('hidden');
    navClient.classList.add('hidden');
  } else {
    navClient.classList.remove('hidden');
    navAdmin.classList.add('hidden');
  }
}

/* ==========================================================================
   3. LOGIN Y REGISTRO (ESTUDIANTE, INDEPENDIENTE, ADMINISTRADOR)
   ========================================================================== */
const loginModal = document.getElementById('login-modal');

document.getElementById('btn-open-login').addEventListener('click', () => {
  loginModal.classList.remove('hidden');
});

document.getElementById('btn-close-login').addEventListener('click', () => {
  loginModal.classList.add('hidden');
});

function quickLogin(role) {
  const presets = {
    'Estudiante': { name: 'Valeria Quispe', email: 'valeria@uni.edu.pe', role: 'Estudiante' },
    'Independiente': { name: 'Carlos Paredes', email: 'carlos.dev@gmail.com', role: 'Independiente' },
    'Administrador': { name: 'Jefe de Operaciones', email: 'admin@studyspace.pe', role: 'Administrador' }
  };

  currentUser = presets[role];
  localStorage.setItem('ss_current_user', JSON.stringify(currentUser));
  loginModal.classList.add('hidden');
  updateUIForUser();

  if (role === 'Administrador') {
    navigateTo('view-admin-dash');
  } else {
    navigateTo('view-spaces');
  }
}

document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('login-name').value.trim();
  const email = document.getElementById('login-email').value.trim();
  const role = document.getElementById('login-role').value;
  const errorEl = document.getElementById('login-error');

  if (name.length < 3 || !email.includes('@')) {
    errorEl.textContent = 'Por favor ingresa un nombre válido y un correo electrónico correcto.';
    return;
  }

  errorEl.textContent = '';
  currentUser = { name, email, role };
  localStorage.setItem('ss_current_user', JSON.stringify(currentUser));
  loginModal.classList.add('hidden');
  updateUIForUser();

  navigateTo(role === 'Administrador' ? 'view-admin-dash' : 'view-spaces');
});

document.getElementById('btn-logout').addEventListener('click', () => {
  currentUser = null;
  localStorage.removeItem('ss_current_user');
  updateUIForUser();
  navigateTo('view-home');
});

/* ==========================================================================
   4. RENDERIZADO DE ESPACIOS, FILTROS Y MAPA DE LOCALES
   ========================================================================== */
function renderSpaces() {
  const grid = document.getElementById('spaces-grid');
  const districtFilter = document.getElementById('filter-district').value;
  const typeFilter = document.getElementById('filter-type').value;

  const filtered = dbSpaces.filter(sp => {
    const matchDist = districtFilter === 'all' || sp.district === districtFilter;
    const matchType = typeFilter === 'all' || sp.type === typeFilter;
    return matchDist && matchType;
  });

  grid.innerHTML = filtered.map(sp => {
    const hasSlots = sp.availableSlots.length > 0;
    return `
      <article class="space-card ${sp.accent}">
        <div>
          <div class="space-top">
            <span class="tag-pill tag-yellow">${sp.district} • ${sp.type}</span>
            <span class="status-pill ${hasSlots ? 'status-available' : 'status-busy'}">
              ${hasSlots ? `${sp.availableSlots.length} horarios libres` : 'Ocupado hoy'}
            </span>
          </div>
          <h3 style="margin: 0.6rem 0;">${sp.name}</h3>
          <ul class="specs-list">
            <li>👥 Capacidad: Hasta <strong>${sp.capacity} persona(s)</strong></li>
            <li>🔌 Tomacorrientes: <strong>${sp.outlets} enchufes disponibles</strong></li>
            <li>📶 Internet: <strong>${sp.wifi}</strong></li>
            <li>🕒 Atención: ${sp.openHours}</li>
            <li>✨ Extra: ${sp.extras}</li>
          </ul>
          <p style="font-size:0.85rem; margin-top:0.75rem; font-weight:600;">Horarios disponibles hoy:</p>
          <div class="slots-preview">
            ${hasSlots 
              ? sp.availableSlots.map(t => `<span class="slot-chip">${t}</span>`).join('') 
              : '<span class="hint-text">Sin turnos disponibles</span>'}
          </div>
        </div>
        <div class="space-footer">
          <span class="price-tag">S/ ${sp.pricePerHour.toFixed(2)} <small style="font-size:0.75rem; font-weight:400;">/hora</small></span>
          <button class="btn btn-primary" ${!hasSlots ? 'disabled' : ''} onclick="startBookingWithSpace('${sp.id}')">
            Reservar
          </button>
        </div>
      </article>
    `;
  }).join('');
}

document.getElementById('filter-district').addEventListener('change', renderSpaces);
document.getElementById('filter-type').addEventListener('change', renderSpaces);

function selectSede(district) {
  document.querySelectorAll('.sede-item').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.includes(district));
  });
  const info = SEDES_INFO[district];
  document.getElementById('map-title').textContent = info.title;
  document.getElementById('map-hours').textContent = info.hours;
  document.getElementById('map-desc').textContent = info.desc;
}

function startBookingWithSpace(spaceId) {
  navigateTo('view-booking');
  document.getElementById('book-space').value = spaceId;
  updateBookingCalculations();
}

/* ==========================================================================
   5. FORMULARIO DE RESERVA, CÁLCULO EN VIVO Y VALIDACIÓN DE PAGO
   ========================================================================== */
function populateBookingForm() {
  const selectSpace = document.getElementById('book-space');
  const currentVal = selectSpace.value;

  selectSpace.innerHTML = dbSpaces.map(sp => 
    `<option value="${sp.id}">${sp.name} (${sp.district}) - S/ ${sp.pricePerHour}/h</option>`
  ).join('');

  if (currentVal) selectSpace.value = currentVal;

  // Fecha mínima: hoy
  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('book-date');
  if (!dateInput.value) dateInput.value = today;
  dateInput.min = today;

  updateBookingCalculations();
}

function updateBookingCalculations() {
  const spaceId = document.getElementById('book-space').value;
  const hours = parseInt(document.getElementById('book-hours').value) || 1;
  const space = dbSpaces.find(s => s.id === spaceId) || dbSpaces[0];

  // Actualizar horarios disponibles del espacio seleccionado
  const timeSelect = document.getElementById('book-time');
  const prevTime = timeSelect.value;
  timeSelect.innerHTML = space.availableSlots.length
    ? space.availableSlots.map(t => `<option value="${t}">${t} hrs</option>`).join('')
    : '<option value="">Sin horarios disponibles</option>';
  if (space.availableSlots.includes(prevTime)) timeSelect.value = prevTime;

  // Actualizar límite de personas y textos de resumen
  const peopleInput = document.getElementById('book-people');
  peopleInput.max = space.capacity;
  document.getElementById('capacity-hint').textContent = `Capacidad máx: ${space.capacity} persona(s)`;

  const total = space.pricePerHour * hours;
  document.getElementById('sum-space').textContent = space.name;
  document.getElementById('sum-sede').textContent = space.district;
  document.getElementById('sum-rate').textContent = `S/ ${space.pricePerHour.toFixed(2)}`;
  document.getElementById('sum-hours').textContent = `${hours} hr(s)`;
  document.getElementById('sum-outlets').textContent = `${space.outlets} enchufes + Wi-Fi`;
  document.getElementById('sum-total').textContent = `S/ ${total.toFixed(2)}`;
}

document.getElementById('book-space').addEventListener('change', updateBookingCalculations);
document.getElementById('book-hours').addEventListener('input', updateBookingCalculations);

// Procesar reserva y validar pago
document.getElementById('booking-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('booking-error');
  errorEl.textContent = '';

  const spaceId = document.getElementById('book-space').value;
  const space = dbSpaces.find(s => s.id === spaceId);
  const date = document.getElementById('book-date').value;
  const time = document.getElementById('book-time').value;
  const hours = parseInt(document.getElementById('book-hours').value);
  const people = parseInt(document.getElementById('book-people').value);
  const activity = document.getElementById('book-activity').value;
  const notes = document.getElementById('book-notes').value.trim() || 'Ninguno';
  const payCard = document.getElementById('pay-card').value.trim();
  const payCode = document.getElementById('pay-code').value.trim();
  const paymentMethod = document.querySelector('input[name="payMethod"]:checked').value;

  const userName = currentUser ? currentUser.name : document.getElementById('book-name').value.trim();
  const userRole = currentUser ? currentUser.role : document.getElementById('book-role').value;

  // Validaciones estrictas
  if (!time) {
    errorEl.textContent = 'Este espacio no tiene horarios disponibles seleccionados.';
    return;
  }
  if (!userName || userName.length < 3) {
    errorEl.textContent = 'Por favor ingresa tu nombre completo para emitir la confirmación.';
    return;
  }
  if (people < 1 || people > space.capacity) {
    errorEl.textContent = `La capacidad máxima de este espacio es de ${space.capacity} persona(s).`;
    return;
  }
  if (hours < 1 || hours > 8) {
    errorEl.textContent = 'La reserva debe ser entre 1 y 8 horas.';
    return;
  }
  if (payCard.length < 9 || payCode.length < 3) {
    errorEl.textContent = 'Ingresa datos válidos en la pasarela de pago para validar tu reserva.';
    return;
  }

  // Generar reserva validada y guardar en base de datos
  const bookingCode = 'SS-' + Math.floor(1000 + Math.random() * 9000);
  const total = space.pricePerHour * hours;

  const newBooking = {
    code: bookingCode,
    userName,
    userRole,
    spaceId: space.id,
    spaceName: space.name,
    district: space.district,
    date,
    time,
    hours,
    people,
    activity,
    notes,
    total,
    paymentMethod,
    status: 'Validada'
  };

  dbBookings.unshift(newBooking);

  // Quitar el horario reservado de la disponibilidad del espacio
  space.availableSlots = space.availableSlots.filter(slot => slot !== time);
  saveDatabase();

  // Mostrar modal de confirmación
  document.getElementById('ticket-details').innerHTML = `
    <p><strong>Código de Confirmación:</strong> ${newBooking.code}</p>
    <p><strong>Titular:</strong> ${newBooking.userName} (${newBooking.userRole})</p>
    <p><strong>Espacio:</strong> ${newBooking.spaceName} - Sede ${newBooking.district}</p>
    <p><strong>Fecha y Hora:</strong> ${newBooking.date} a las ${newBooking.time} (${newBooking.hours}h)</p>
    <p><strong>Asistentes:</strong> ${newBooking.people} persona(s) • ${newBooking.activity}</p>
    <p><strong>Total Pagado:</strong> S/ ${newBooking.total.toFixed(2)} (${newBooking.paymentMethod})</p>
  `;

  document.getElementById('confirm-modal').classList.remove('hidden');
  document.getElementById('booking-form').reset();
  updateBookingCalculations();
});

function closeConfirmModal() {
  document.getElementById('confirm-modal').classList.add('hidden');
  if (currentUser && currentUser.role === 'Administrador') {
    navigateTo('view-admin-dash');
  } else {
    navigateTo('view-client-dash');
  }
}

/* ==========================================================================
   6. VISTAS DE CLIENTE Y PANEL DE ADMINISTRADOR (JEFE)
   ========================================================================== */
function renderClientBookings() {
  const container = document.getElementById('client-bookings-list');
  const myBookings = currentUser
    ? dbBookings.filter(b => b.userName.toLowerCase() === currentUser.name.toLowerCase())
    : dbBookings;

  if (myBookings.length === 0) {
    container.innerHTML = `<p class="hint-text">Aún no tienes reservas registradas. ¡Explora nuestros espacios y reserva el tuyo!</p>`;
    return;
  }

  container.innerHTML = myBookings.map(b => `
    <article class="ticket-item">
      <div class="space-top">
        <span class="tag-pill tag-yellow">Código: ${b.code}</span>
        <span class="status-pill status-available">✓ ${b.status}</span>
      </div>
      <h3 style="margin: 0.6rem 0;">${b.spaceName} (${b.district})</h3>
      <p>📅 <strong>${b.date}</strong> • 🕒 <strong>${b.time}</strong> (${b.hours} hrs)</p>
      <p>👥 ${b.people} persona(s) • 🎯 ${b.activity}</p>
      <p>📝 Requerimiento: <em>${b.notes}</em></p>
      <p style="margin-top:0.6rem; font-weight:700; color: var(--pastel-blue-dark);">Pagado: S/ ${b.total.toFixed(2)}</p>
    </article>
  `).join('');
}

function renderAdminDashboard() {
  // Calcular ganancias totales y espacios disponibles
  const totalRevenue = dbBookings.reduce((acc, b) => acc + b.total, 0);
  const availableSpacesCount = dbSpaces.filter(s => s.availableSlots.length > 0).length;

  document.getElementById('admin-revenue').textContent = `S/ ${totalRevenue.toFixed(2)}`;
  document.getElementById('admin-available').textContent = `${availableSpacesCount} / ${dbSpaces.length} sedes`;
  document.getElementById('admin-total-bookings').textContent = dbBookings.length;

  const tbody = document.getElementById('admin-bookings-tbody');
  tbody.innerHTML = dbBookings.map(b => `
    <tr>
      <td><strong>${b.code}</strong></td>
      <td>${b.userName}<br><small class="hint-text">${b.userRole}</small></td>
      <td>${b.spaceName}<br><small>${b.district}</small></td>
      <td>${b.date}<br><strong>${b.time} (${b.hours}h)</strong></td>
      <td>${b.people} pers.<br><small>${b.activity}</small></td>
      <td>${b.notes}</td>
      <td><strong>S/ ${b.total.toFixed(2)}</strong></td>
      <td><span class="status-pill status-available">${b.status}</span></td>
    </tr>
  `).join('');
}

// Inicialización al cargar la página
updateUIForUser();
renderSpaces();
populateBookingForm();