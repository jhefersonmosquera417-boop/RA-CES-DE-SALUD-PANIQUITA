'use strict';

let categoriaActiva = 'Todas';
let terminoCatalogo = '';

function filtrarCatalogo() {
  // Leer el texto escrito por el usuario
  terminoCatalogo = document.getElementById('catalogo-search').value;
  renderCatalogo(); 
}

function filtrarPorCategoria(btn, cat) {
  
  categoriaActiva = cat;

  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');

  renderCatalogo(); 
}

const SINONIMOS = {
  // Cabeza y sistema nervioso
  'cabeza':        'nervioso',
  'cefalea':       'nervioso',
  'migrana':       'nervioso',
  'migraña':       'nervioso',
  'estres':        'nervioso',
  'estrés':        'nervioso',
  'ansiedad':      'nervioso',
  'nervios':       'nervioso',
  'insomnio':      'nervioso',
  'dormir':        'nervioso',
  'sueno':         'nervioso',
  'sueño':         'nervioso',
  'palpitaciones': 'nervioso',
  'angustia':      'nervioso',
  'tension':       'nervioso',

  // Estómago y digestión
  'estomago':      'digestivo',
  'estómago':      'digestivo',
  'barriga':       'digestivo',
  'gases':         'digestivo',
  'flatulencia':   'digestivo',
  'nausea':        'digestivo',
  'náusea':        'digestivo',
  'vomito':        'digestivo',
  'vómito':        'digestivo',
  'colico':        'digestivo',
  'cólico':        'digestivo',
  'digestion':     'digestivo',
  'digestión':     'digestivo',
  'pesadez':       'digestivo',
  'acidez':        'digestivo',
  'diarrea':       'digestivo',
  'parasitos':     'digestivo',
  'parásitos':     'digestivo',
  'higado':        'digestivo',
  'hígado':        'digestivo',
  'gastritis':     'digestivo',
  'ulcera':        'digestivo',
  'úlcera':        'digestivo',
  'lombrices':     'digestivo',

  // Gripe, tos y respiración
  'gripe':         'respiratorio',
  'tos':           'respiratorio',
  'resfrio':       'respiratorio',
  'resfriado':     'respiratorio',
  'congestion':    'respiratorio',
  'congestión':    'respiratorio',
  'mocos':         'respiratorio',
  'bronquitis':    'respiratorio',
  'pulmon':        'respiratorio',
  'pulmón':        'respiratorio',
  'flema':         'respiratorio',
  'sinusitis':     'respiratorio',
  'respirar':      'respiratorio',
  'fiebre':        'respiratorio',

  // Piel
  'piel':          'dermatologico',
  'quemadura':     'dermatologico',
  'herida':        'dermatologico',
  'cicatriz':      'dermatologico',
  'acne':          'dermatologico',
  'acné':          'dermatologico',
  'eczema':        'dermatologico',
  'irritacion':    'dermatologico',
  'irritación':    'dermatologico',
  'ronchas':       'dermatologico',
  'manchas':       'dermatologico',

  // Dolor e inflamación
  'dolor':         'analgesico',
  'duele':         'analgesico',
  'inflamacion':   'antiinflamatorio',
  'inflamación':   'antiinflamatorio',
  'golpe':         'antiinflamatorio',
  'moretón':       'antiinflamatorio',
  'moreton':       'antiinflamatorio',
  'artritis':      'antiinflamatorio',
  'muscular':      'antiinflamatorio',
  'articulacion':  'antiinflamatorio',
  'articulación':  'antiinflamatorio',

  // Depuración y sangre
  'sangre':        'depurativo',
  'rinon':         'depurativo',
  'riñon':         'depurativo',
  'riñón':         'depurativo',
  'limpiar':       'depurativo',
  'depurar':       'depurativo',
  'toxinas':       'depurativo',
  'liquidos':      'depurativo',
  'líquidos':      'depurativo',
  'retencion':     'depurativo',
  'retención':     'depurativo',
  'anemia':        'depurativo',

  // Urinario
  'orina':         'urinario',
  'orinar':        'urinario',
  'vejiga':        'urinario',
  'diuretico':     'urinario',
  'diurético':     'urinario',

  // Cicatrizante
  'cicatriz':      'cicatrizante',
  'cicatrizar':    'cicatrizante',

  // Relajante
  'relajar':       'relajante',
  'relajante':     'relajante',
  'calma':         'relajante',
  'calmar':        'relajante',

  // Antiséptico
  'infeccion':     'antiséptico',
  'infección':     'antiséptico',
  'bacterias':     'antiséptico',
  'desinfectar':   'antiséptico',

  // Antiparasitario
  'parasito':      'antiparasitario',
  'parásito':      'antiparasitario',
  'lombriz':       'antiparasitario'
};

const PALABRAS_IGNORAR = [
  'me', 'te', 'le', 'se', 'mi', 'tu', 'su',
  'el', 'la', 'lo', 'los', 'las',
  'un', 'una', 'unos', 'unas',
  'de', 'del', 'al', 'en', 'con', 'por', 'para',
  'que', 'es', 'hay', 'como', 'si',
  'tengo', 'siento', 'estoy', 'tenemos',
  'mucho', 'poco', 'muy', 'bien', 'mal',
  'bueno', 'buena', 'sirve', 'ayuda',
  'duele', 'duelen', 'siento', 'sufro'
];

function traducirSintoma(query) {
  const palabras = query.split(/\s+/);

  // Primero buscar palabras específicas (ignorando genéricas)
  for (const palabra of palabras) {
    if (PALABRAS_IGNORAR.includes(palabra)) continue;
    const traduccion = SINONIMOS[palabra];
    if (traduccion) return traduccion;
  }

  // Si no encontró nada específico, intentar con todas incluyendo genéricas
  for (const palabra of palabras) {
    const traduccion = SINONIMOS[palabra];
    if (traduccion) return traduccion;
  }

  return null;
}

function buscarPlanta() {
  const query   = document.getElementById('buscador-input').value.trim().toLowerCase();
  const results = document.getElementById('buscador-results');
  const empty   = document.getElementById('buscador-empty');
  const hint    = document.getElementById('buscador-hint');

  // Si el usuario escribió menos de 2 caracteres, mostrar pista
  if (query.length < 2) {
    results.innerHTML = '';
    empty.classList.add('oculto');
    hint.classList.remove('oculto');
    return;
  }

  // Ocultar pista y ejecutar búsqueda
  hint.classList.add('oculto');

  // Traducir síntoma si el usuario escribió algo como
  // "me duele la cabeza" o "dolor de estómago"
  const termino = traducirSintoma(query) || query;

  // Mostrar etiqueta informativa si se tradujo un síntoma
  let etiqueta = '';
  if (termino !== query) {
    etiqueta = '<p class="buscador-traduccion">🌿 Mostrando plantas para: <strong>' +
      termino.charAt(0).toUpperCase() + termino.slice(1) +
      '</strong> (basado en tu búsqueda)</p>';
  }

  // Filtrar sobre el arreglo PLANTAS (definido en data.js)
  const lista = PLANTAS.filter(p =>
    p.nombre.toLowerCase().includes(query)               ||
    p.nombreCientifico.toLowerCase().includes(query)     ||
    p.categoria.toLowerCase().includes(query)            ||
    p.descripcion.toLowerCase().includes(query)          ||
    p.categoria.toLowerCase().includes(termino)          ||
    p.beneficios.some(b => b.toLowerCase().includes(query)) ||
    p.beneficios.some(b => b.toLowerCase().includes(termino)) ||
    (p.enfermedades || []).some(e => e.toLowerCase().includes(query)) ||
    (p.enfermedades || []).some(e => e.toLowerCase().includes(termino))
  );

  // Renderizar etiqueta + resultados usando crearTarjeta() de app.js
  results.innerHTML = etiqueta + lista.map(p => crearTarjeta(p)).join('');

  // Mostrar u ocultar mensaje de "sin resultados"
  empty.classList.toggle('oculto', lista.length > 0);

  return lista.length;
}

// Desplaza la vista hasta la primera planta encontrada.
// Se activa al escribir, presionar ENTER o hacer clic en "Buscar".
function irAPrimerResultado() {
  const primero = document.querySelector('#buscador-results .plant-card');
  if (primero) {
    primero.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// Envoltorio usado por el botón "Buscar" y la tecla ENTER
function ejecutarBusqueda(event) {
  if (event) event.preventDefault();
  buscarPlanta();
  irAPrimerResultado();
}