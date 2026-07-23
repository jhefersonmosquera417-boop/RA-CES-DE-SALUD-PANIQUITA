
'use strict';

const CLAVE_USUARIOS = 'ra_usuarios';
const CLAVE_SESION   = 'ra_sesion_activa';

//1. ROUTER SPA

const VISTAS_VALIDAS = ['inicio', 'catalogo', 'buscador', 'saberes', 'registro', 'login', 'perfil', 'aviso'];

function mostrarVista(id) {
  if (!VISTAS_VALIDAS.includes(id)) return;

  if (id === 'perfil' && !obtenerSesionActiva()) {
    mostrarVista('login');
    mostrarToast('Inicia sesión para acceder a tu perfil.', 'info');
    return;
  }
  if ((id === 'login' || id === 'registro') && obtenerSesionActiva()) {
    mostrarVista('perfil');
    return;
  }

  document.querySelectorAll('.vista').forEach(v => v.classList.add('oculto'));
  const target = document.getElementById('vista-' + id);
  if (target) target.classList.remove('oculto');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (id === 'inicio')   { renderHomeCards(); actualizarHeroSaludo(); }
  if (id === 'catalogo') renderCatalogo();
  if (id === 'saberes')  renderSaberes();
  if (id === 'perfil')   cargarDatosPerfil();
}

//2. HELPERS localStorage 

function obtenerTodosLosUsuarios() {
  const datos = localStorage.getItem(CLAVE_USUARIOS);
  return datos ? JSON.parse(datos) : [];
}
function guardarTodosLosUsuarios(arregloUsuarios) {
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(arregloUsuarios));
}
function buscarUsuarioPorEmail(email) {
  const usuarios = obtenerTodosLosUsuarios();
  return usuarios.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}
function obtenerSesionActiva() {
  const datos = localStorage.getItem(CLAVE_SESION);
  return datos ? JSON.parse(datos) : null;
}

// 3. CRUD DE USUARIOS  

// CREATE
function registrarUsuario(nombre, email, password) {
  if (!nombre || !email || !password)
    return { exito: false, mensaje: 'Todos los campos son obligatorios.' };
  if (password.length < 6)
    return { exito: false, mensaje: 'La contraseña debe tener al menos 6 caracteres.' };
  if (buscarUsuarioPorEmail(email))
    return { exito: false, mensaje: 'Ya existe una cuenta con ese correo.' };

  const nuevoUsuario = {
    id:            Date.now(),
    nombre:        nombre.trim(),
    email:         email.toLowerCase().trim(),
    password:      password,
    favoritos:     [],
    fechaRegistro: new Date().toISOString()
  };
  const usuarios = obtenerTodosLosUsuarios();
  usuarios.push(nuevoUsuario);
  guardarTodosLosUsuarios(usuarios);
  return { exito: true, mensaje: '¡Cuenta creada! Ya puedes iniciar sesión.' };
}

// READ
function iniciarSesion(email, password) {
  if (!email || !password)
    return { exito: false, mensaje: 'Ingresa tu correo y contraseña.' };
  const usuario = buscarUsuarioPorEmail(email);
  if (!usuario)
    return { exito: false, mensaje: 'No existe ninguna cuenta con ese correo.' };
  if (usuario.password !== password)
    return { exito: false, mensaje: 'La contraseña es incorrecta.' };

  const datosSesion = { id: usuario.id, nombre: usuario.nombre, email: usuario.email };
  localStorage.setItem(CLAVE_SESION, JSON.stringify(datosSesion));
  return { exito: true, usuario: datosSesion };
}

function actualizarUsuario(email, nuevosDatos) {
  if (!nuevosDatos.nombre || nuevosDatos.nombre.trim() === '')
    return { exito: false, mensaje: 'El nombre no puede estar vacío.' };
  if (nuevosDatos.password && nuevosDatos.password.length < 6)
    return { exito: false, mensaje: 'La nueva contraseña debe tener al menos 6 caracteres.' };

  const usuarios = obtenerTodosLosUsuarios();
  const indice   = usuarios.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  if (indice === -1) return { exito: false, mensaje: 'Usuario no encontrado.' };

  usuarios[indice].nombre = nuevosDatos.nombre.trim();
  if (nuevosDatos.password && nuevosDatos.password.trim() !== '')
    usuarios[indice].password = nuevosDatos.password;

  guardarTodosLosUsuarios(usuarios);

  const sesion = obtenerSesionActiva();
  if (sesion && sesion.email === email) {
    sesion.nombre = usuarios[indice].nombre;
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  }
  return { exito: true, usuario: usuarios[indice] };
}

function eliminarUsuario(email) {
  const usuarios = obtenerTodosLosUsuarios();
  const existe   = usuarios.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (!existe) return { exito: false, mensaje: 'Usuario no encontrado.' };

  const actualizados = usuarios.filter(u => u.email.toLowerCase() !== email.toLowerCase());
  guardarTodosLosUsuarios(actualizados);
  cerrarSesion(false);
  return { exito: true, mensaje: 'Tu cuenta ha sido eliminada correctamente.' };
}

// Cerrar sesión
function cerrarSesion(mostrarMensaje = true) {
  localStorage.removeItem(CLAVE_SESION);
  actualizarNavegacion(false);
  mostrarVista('inicio');
  if (mostrarMensaje) mostrarToast('Sesión cerrada correctamente.', 'info');
}

// 4. MANEJADORES DE FORMULARIO  

function manejarRegistro(event) {
  event.preventDefault();
  const nombre    = document.getElementById('reg-nombre').value;
  const email     = document.getElementById('reg-email').value;
  const password  = document.getElementById('reg-pass').value;
  const confirmar = document.getElementById('reg-pass-confirm').value;

  if (password !== confirmar) {
    mostrarMensaje('msg-registro', 'Las contraseñas no coinciden.', 'error');
    return;
  }
  const resultado = registrarUsuario(nombre, email, password);
  if (resultado.exito) {
    const primerNombre = nombre.trim().split(' ')[0];
    const mensajeBienvenida = '¡Bienvenido(a), ' + primerNombre + '! Tu cuenta fue creada correctamente. Ahora puedes iniciar sesión para guardar tus plantas favoritas y explorar el Portal Raíces de Salud.';
    mostrarMensaje('msg-registro', mensajeBienvenida, 'exito');
    mostrarToast('¡Bienvenido(a), ' + primerNombre + '! Cuenta creada. 🌿', 'exito');
    document.getElementById('form-registro').reset();
    setTimeout(() => mostrarVista('login'), 1800);
  } else {
    mostrarMensaje('msg-registro', resultado.mensaje, 'error');
  }
}

function manejarLogin(event) {
  event.preventDefault();
  const email    = document.getElementById('login-email').value;
  const password = document.getElementById('login-pass').value;
  const resultado = iniciarSesion(email, password);

  if (resultado.exito) {
    document.getElementById('form-login').reset();
    ocultarMensaje('msg-login');
    actualizarNavegacion(true);
    mostrarDisclaimer(resultado.usuario.nombre, function(nombre) {
      const primerNombre = nombre.split(' ')[0];
      mostrarToast('¡Bienvenido nuevamente, ' + primerNombre + '! 🌿', 'exito');
      mostrarVista('inicio');
    });
  } else {
    mostrarMensaje('msg-login', resultado.mensaje, 'error');
  }
}

function manejarActualizacion(event) {
  event.preventDefault();
  const sesion = obtenerSesionActiva();
  if (!sesion) return;

  const resultado = actualizarUsuario(sesion.email, {
    nombre:   document.getElementById('edit-nombre').value,
    password: document.getElementById('edit-pass').value
  });

  if (resultado.exito) {
    mostrarMensaje('msg-perfil', '¡Perfil actualizado exitosamente!', 'exito');
    mostrarToast('Cambios guardados. ✅', 'exito');
    cargarDatosPerfil();
  } else {
    mostrarMensaje('msg-perfil', resultado.mensaje, 'error');
  }
}

function confirmarEliminarCuenta() {
  abrirModal(
    '¿Eliminar cuenta?',
    'Esta acción es irreversible. Se borrarán todos tus datos y tu Herbolario.',
    function() {
      const sesion = obtenerSesionActiva();
      if (!sesion) return;
      const resultado = eliminarUsuario(sesion.email);
      if (resultado.exito) {
        mostrarToast('Tu cuenta ha sido eliminada. ¡Hasta pronto!', 'info');
        mostrarVista('inicio');
      } else {
        mostrarToast(resultado.mensaje, 'error');
      }
    }
  );
}

// 5. NAVEGACIÓN DINÁMICA  

function actualizarNavegacion(haySesion) {
  const navAuth = document.getElementById('nav-auth');
  if (!navAuth) return;

  if (haySesion) {
    const sesion = obtenerSesionActiva();
    const nombre = sesion ? sesion.nombre.split(' ')[0] : 'Usuario';
    navAuth.innerHTML =
      '<button class="btn-nav-user" onclick="mostrarVista(\'perfil\')">👤 ' + nombre + '</button>' +
      '<button class="btn-nav-ghost" onclick="cerrarSesion()">🚪 Cerrar sesión</button>';
  } else {
    navAuth.innerHTML =
      '<button class="btn-nav-ghost" onclick="mostrarVista(\'login\')">Iniciar Sesión</button>' +
      '<button class="btn-nav-user" onclick="mostrarVista(\'registro\')">Registrarse</button>';
  }
}

// Textos por defecto del Hero (usuario sin sesión)
const HERO_TITULO_DEFECTO = 'Bienvenido al <em>Portal Raíces de Salud</em>';
const HERO_SUB_DEFECTO    = 'Conservando el conocimiento ancestral de la medicina tradicional del Resguardo Indígena de Paniquita.';

// Personaliza el mensaje del Hero según haya o no sesión activa
function actualizarHeroSaludo() {
  const tituloEl = document.getElementById('hero-title-text');
  const subEl    = document.getElementById('hero-sub-text');
  if (!tituloEl || !subEl) return;

  const sesion = obtenerSesionActiva();
  if (sesion) {
    const primerNombre = sesion.nombre.split(' ')[0];
    tituloEl.innerHTML = '¡Bienvenido nuevamente, <em>' + primerNombre + '</em>!';
    subEl.textContent  = 'Continúa explorando y guardando tus plantas favoritas del Resguardo Indígena de Paniquita.';
  } else {
    tituloEl.innerHTML = HERO_TITULO_DEFECTO;
    subEl.textContent  = HERO_SUB_DEFECTO;
  }
}

// 6. CARGAR DATOS EN VISTA PERFIL

function cargarDatosPerfil() {
  const sesion = obtenerSesionActiva();
  if (!sesion) { mostrarVista('login'); return; }

  const usuarios = obtenerTodosLosUsuarios();
  const u        = usuarios.find(x => x.id === sesion.id) || sesion;

  const iniciales = u.nombre
    .split(' ')
    .map(function(p) { return p[0] ? p[0].toUpperCase() : ''; })
    .join('')
    .substring(0, 2);

  const favIdsPreview = u.favoritos || [];
  const fechaTexto = u.fechaRegistro
    ? new Date(u.fechaRegistro).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  document.getElementById('perfil-info').innerHTML =
    '<div class="perfil-avatar-iniciales" title="Foto de perfil por defecto">' + iniciales + '</div>' +
    '<p class="perfil-name">' + u.nombre + '</p>' +
    '<p class="perfil-email">' + u.email + '</p>' +
    '<span class="badge-sesion-activa">● Sesión activa</span>' +
    '<div class="perfil-datos-extra">' +
      '<div class="perfil-dato"><span class="perfil-dato-label">📅 Miembro desde</span><span class="perfil-dato-valor">' + fechaTexto + '</span></div>' +
      '<div class="perfil-dato"><span class="perfil-dato-label">🌿 Plantas favoritas</span><span class="perfil-dato-valor">' + favIdsPreview.length + '</span></div>' +
    '</div>' +
    '<hr class="divider" />' +
    '<h3 class="perfil-section-title">✏️ Editar Perfil</h3>' +
    '<form id="form-editar" onsubmit="manejarActualizacion(event)">' +
      '<div class="form-group">' +
        '<label>Nombre completo</label>' +
        '<input type="text" id="edit-nombre" value="' + u.nombre + '" required />' +
      '</div>' +
      '<div class="form-group">' +
        '<label>Correo electrónico</label>' +
        '<input type="email" value="' + u.email + '" disabled />' +
        '<small>El correo no se puede cambiar (es tu identificador)</small>' +
      '</div>' +
      '<div class="form-group">' +
        '<label>Nueva contraseña <span class="opcional">(opcional)</span></label>' +
        '<input type="password" id="edit-pass" placeholder="Dejar en blanco para no cambiar" minlength="6" />' +
      '</div>' +
      '<div id="msg-perfil" class="msg-inline oculto"></div>' +
      '<button type="submit" class="btn-primary btn-full">💾 Guardar cambios</button>' +
    '</form>' +
    '<hr class="divider" />' +
    '<button class="btn-danger btn-full" onclick="confirmarEliminarCuenta()">🗑 Eliminar mi cuenta</button>' +
    '<button class="btn-cerrar-sesion btn-full" onclick="cerrarSesion()">🚪 Cerrar sesión</button>';

  const favIds     = u.favoritos || [];
  const herbolario = PLANTAS.filter(function(p) { return favIds.includes(p.id); });
  const lista      = document.getElementById('herbolario-lista');
  const empty      = document.getElementById('herbolario-empty');
  lista.innerHTML  = herbolario.map(function(p) { return crearTarjeta(p); }).join('');
  empty.classList.toggle('oculto', herbolario.length > 0);
}

// 7. FAVORITOS / HERBOLARIO

function getFavoritos() {
  const sesion = obtenerSesionActiva();
  if (!sesion) return [];
  const u = obtenerTodosLosUsuarios().find(function(x) { return x.id === sesion.id; });
  return u ? (u.favoritos || []) : [];
}

function toggleFavorito(plantaId, btnEl) {
  if (!obtenerSesionActiva()) {
    mostrarToast('Inicia sesión para guardar en tu Herbolario 🌿', 'info');
    return;
  }
  const sesion   = obtenerSesionActiva();
  const usuarios = obtenerTodosLosUsuarios();
  const idx      = usuarios.findIndex(function(u) { return u.id === sesion.id; });
  if (idx < 0) return;

  const favs  = usuarios[idx].favoritos || [];
  const esFav = favs.includes(plantaId);

  if (esFav) {
    usuarios[idx].favoritos = favs.filter(function(id) { return id !== plantaId; });
    btnEl.classList.remove('guardado');
    btnEl.textContent = '🤍';
    mostrarToast('Eliminado de tu Herbolario', 'info');
  } else {
    usuarios[idx].favoritos = favs.concat([plantaId]);
    btnEl.classList.add('guardado');
    btnEl.textContent = '💚';
    mostrarToast('¡Guardado en tu Herbolario! 🌿', 'exito');
  }
  guardarTodosLosUsuarios(usuarios);
  localStorage.setItem(CLAVE_SESION, JSON.stringify({ id: sesion.id, nombre: sesion.nombre, email: sesion.email }));
}

function toggleFavoritoModal(plantaId) {
  toggleFavorito(plantaId, document.getElementById('modal-fav-btn'));
}

// 8. RENDER DE TARJETAS

function crearTarjeta(p) {
  const esFav   = getFavoritos().includes(p.id);
  const imgHtml = p.imagen
    ? '<img src="' + p.imagen + '" alt="' + p.nombre + '" loading="lazy" />'
    : '<div class="card-img-placeholder" style="background:' + (p.color||'#e9f5e9') + '">' + (p.emoji||'🌿') + '</div>';

  return '<div class="plant-card">' +
    '<div class="card-img-wrap" onclick="verDetalle(' + p.id + ')">' +
      imgHtml +
      '<span class="card-badge ' + badgeClass(p.categoria) + '">' + p.categoria + '</span>' +
    '</div>' +
    '<div class="card-body" onclick="verDetalle(' + p.id + ')">' +
      '<p class="card-name">' + p.nombre + '</p>' +
      '<p class="card-sci">' + p.nombreCientifico + '</p>' +
      '<p class="card-desc">' + p.descripcion + '</p>' +
    '</div>' +
    '<div class="card-footer">' +
      '<button class="btn-ver" onclick="verDetalle(' + p.id + ')">Ver detalle →</button>' +
      '<button class="btn-fav ' + (esFav?'guardado':'') + '" onclick="toggleFavorito(' + p.id + ',this)" title="' + (esFav?'En mi Herbolario':'Guardar en Herbolario') + '">' +
        (esFav?'💚':'🤍') +
      '</button>' +
    '</div>' +
  '</div>';
}

function renderHomeCards() {
  const c = document.getElementById('home-cards');
  if (c) c.innerHTML = PLANTAS.slice(0,6).map(function(p){ return crearTarjeta(p); }).join('');
}

function renderCatalogo() {
  const query = terminoCatalogo.toLowerCase();
  const lista = PLANTAS.filter(function(p) {
    const matchCat  = categoriaActiva === 'Todas' || p.categoria === categoriaActiva;
    const matchText = !query ||
      p.nombre.toLowerCase().includes(query) ||
      p.categoria.toLowerCase().includes(query) ||
      p.nombreCientifico.toLowerCase().includes(query);
    return matchCat && matchText;
  });
  document.getElementById('catalogo-cards').innerHTML = lista.map(function(p){ return crearTarjeta(p); }).join('');
  document.getElementById('catalogo-empty').classList.toggle('oculto', lista.length > 0);
}

// 8b. SABERES ANCESTRALES

function crearTarjetaSaber(s) {
  return '<div class="plant-card saber-card">' +
    '<div class="card-img-wrap saber-img-wrap" onclick="verSaberDetalle(' + s.id + ')" style="background:' + s.color + '">' +
      '<span class="saber-emoji">' + s.emoji + '</span>' +
    '</div>' +
    '<div class="card-body" onclick="verSaberDetalle(' + s.id + ')">' +
      '<p class="card-name">' + s.titulo + '</p>' +
      '<p class="card-desc">' + s.resumen + '</p>' +
    '</div>' +
    '<div class="card-footer">' +
      '<button class="btn-ver" onclick="verSaberDetalle(' + s.id + ')">Leer más →</button>' +
    '</div>' +
  '</div>';
}

function renderSaberes() {
  const c = document.getElementById('saberes-cards');
  if (c && typeof SABERES !== 'undefined') {
    c.innerHTML = SABERES.map(function(s){ return crearTarjetaSaber(s); }).join('');
  }
}

function verSaberDetalle(id) {
  const s = SABERES.find(function(x){ return x.id === id; });
  if (!s) return;

  document.getElementById('modal-content').innerHTML =
    '<div class="modal-img-placeholder saber-modal-img" style="background:' + s.color + '">' + s.emoji + '</div>' +
    '<div class="modal-body">' +
      '<h2>' + s.titulo + '</h2>' +
      '<div class="modal-section"><p>' + s.contenido + '</p></div>' +
      '<div class="modal-warning">📣 Contenido presentado con fines educativos y de respeto cultural. No sustituye el acompañamiento de los sabedores tradicionales de la comunidad.</div>' +
    '</div>';

  document.getElementById('modal-overlay').classList.remove('oculto');
  document.body.style.overflow = 'hidden';
}

// 9. MODAL DETALLE DE PLANTA

function verDetalle(id) {
  const p = PLANTAS.find(function(x){ return x.id === id; });
  if (!p) return;
  const esFav   = getFavoritos().includes(p.id);
  const imgHtml = p.imagen
    ? '<img src="' + p.imagen + '" alt="' + p.nombre + '" class="modal-img" loading="lazy" />'
    : '<div class="modal-img-placeholder" style="background:' + (p.color||'#e9f5e9') + '">' + (p.emoji||'🌿') + '</div>';

  document.getElementById('modal-content').innerHTML =
    imgHtml +
    '<div class="modal-body">' +
      '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;flex-wrap:wrap;">' +
        '<div><h2>' + p.nombre + '</h2><p class="sci">' + p.nombreCientifico + '</p>' +
        '<span class="card-badge ' + badgeClass(p.categoria) + '">' + p.categoria + '</span></div>' +
        '<button class="btn-fav ' + (esFav?'guardado':'') + '" id="modal-fav-btn" onclick="toggleFavoritoModal(' + p.id + ')" style="font-size:1.4rem;padding:.5rem .8rem;">' + (esFav?'💚':'🤍') + '</button>' +
      '</div>' +
      '<div class="modal-section"><h4>Descripción</h4><p>' + p.descripcion + '</p></div>' +
      (p.parteUtilizada ? '<div class="modal-section"><h4>Parte Utilizada</h4><p>' + p.parteUtilizada + '</p></div>' : '') +
      '<div class="modal-section"><h4>Beneficios / Propiedades</h4><ul>' + p.beneficios.map(function(b){ return '<li>'+b+'</li>'; }).join('') + '</ul></div>' +
      (p.enfermedades && p.enfermedades.length ? '<div class="modal-section"><h4>Enfermedades / Síntomas</h4><div class="modal-tags">' + p.enfermedades.map(function(e){ return '<span class="modal-tag">'+e+'</span>'; }).join('') + '</div></div>' : '') +
      '<div class="modal-section"><h4>Modo de Preparación</h4><p>' + p.preparacion + '</p></div>' +
      (p.formaDeUso ? '<div class="modal-section"><h4>Forma de Uso</h4><p>' + p.formaDeUso + '</p></div>' : '') +
      '<div class="modal-warning">⚠️ <strong>Contraindicaciones:</strong> ' + p.contraindicaciones + '</div>' +
      (p.advertencias ? '<div class="modal-warning modal-warning-adv">🚧 <strong>Advertencias:</strong> ' + p.advertencias + '</div>' : '') +
    '</div>';

  document.getElementById('modal-overlay').classList.remove('oculto');
  document.body.style.overflow = 'hidden';
}

function cerrarDetalle() {
  document.getElementById('modal-overlay').classList.add('oculto');
  document.body.style.overflow = '';
}
function cerrarModal(e) {
  if (e.target === document.getElementById('modal-overlay')) cerrarDetalle();
}
document.addEventListener('keydown', function(e){ if (e.key === 'Escape') cerrarDetalle(); });

// 10. MODAL DE CONFIRMACIÓN  

function abrirModal(titulo, mensaje, alConfirmar) {
  document.getElementById('modal-confirm-titulo').textContent  = titulo;
  document.getElementById('modal-confirm-mensaje').textContent = mensaje;
  document.getElementById('modal-confirm-btn').onclick = function() {
    cerrarModalConfirm();
    alConfirmar();
  };
  document.getElementById('modal-confirmacion').classList.remove('oculto');
}
function cerrarModalConfirm() {
  document.getElementById('modal-confirmacion').classList.add('oculto');
}

//11. UTILS — Toast y mensajes inline

function mostrarToast(texto, tipo) {
  tipo = tipo || 'info';
  const t = document.getElementById('toast');
  t.textContent = texto;
  t.className   = 'toast toast-' + tipo;
  t.classList.remove('oculto');
  clearTimeout(t._timer);
  t._timer = setTimeout(function(){ t.classList.add('oculto'); }, 3200);
}

function mostrarMensaje(idElemento, texto, tipo) {
  const el = document.getElementById(idElemento);
  if (!el) return;
  el.textContent = texto;
  el.classList.remove('oculto', 'msg-exito', 'msg-error');
  el.classList.add(tipo === 'exito' ? 'msg-exito' : 'msg-error');
}
function ocultarMensaje(idElemento) {
  const el = document.getElementById(idElemento);
  if (el) el.classList.add('oculto');
}

function badgeClass(categoria) {
  const map = {
    'Digestivo':        'badge-digestivo',
    'Respiratorio':     'badge-respiratorio',
    'Dermatológico':    'badge-dermatologico',
    'Nervioso':         'badge-nervioso',
    'Antiinflamatorio': 'badge-antiinflamatorio',
    'Analgésico':       'badge-analgesico',
    'Depurativo':       'badge-depurativo',
    'Urinario':         'badge-urinario',
    'Cicatrizante':     'badge-cicatrizante',
    'Antiséptico':      'badge-antiseptico',
    'Relajante':        'badge-relajante',
    'Antiparasitario':  'badge-antiparasitario'
  };
  return map[categoria] || 'badge-default';
}

//   MODAL DISCLAIMER — aparece al login

function mostrarDisclaimer(nombreUsuario, callback) {
  // Guardar el callback para ejecutarlo al aceptar
  window._disclaimerCallback = callback;
  window._disclaimerNombre   = nombreUsuario;
  document.getElementById('modal-disclaimer').classList.remove('oculto');
  document.body.style.overflow = 'hidden';
}

function aceptarDisclaimer() {
  document.getElementById('modal-disclaimer').classList.add('oculto');
  document.body.style.overflow = '';
  // Ejecutar lo que estaba pendiente (bienvenida + navegar)
  if (window._disclaimerCallback) {
    window._disclaimerCallback(window._disclaimerNombre);
    window._disclaimerCallback = null;
  }
}

// 12. INICIALIZACIÓN  

document.addEventListener('DOMContentLoaded', function() {
  // Cerrar modal confirmación al hacer clic en el fondo (del profesor)
  document.getElementById('modal-confirmacion')
    .addEventListener('click', function(e){ if (e.target === this) cerrarModalConfirm(); });

  // Restaurar sesión si existía (del profesor)
  const sesionGuardada = obtenerSesionActiva();
  actualizarNavegacion(sesionGuardada ? true : false);
  mostrarVista('inicio');
});