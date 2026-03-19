/**
 * Servicio de Procesamiento de Lenguaje Natural (NLP)
 * Clasificación automática de PQRS con jerga local colombiana
 */

export type TipoPQRS = 'Peticion' | 'Queja' | 'Reclamo' | 'Sugerencia';
export type Prioridad = 'Alta' | 'Media' | 'Baja';

export interface ClasificacionResult {
  tipo: TipoPQRS;
  prioridad: Prioridad;
  confidence: number;
  keywords: string[];
}

// Palabras clave para clasificación de tipo PQRS
const KEYWORDS_PETICION = [
  'solicito', 'solicitud', 'requiero', 'necesito', 'pido', 'petición',
  'información', 'consulta', 'deseo saber', 'quiero obtener', 'me gustaría',
  'permiso', 'autorización', 'acceso', 'documento', 'certificado',
  'requiero información', 'quisiera', 'me interesa', 'quisiera saber'
];

const KEYWORDS_QUEJA = [
  'queja', 'quejo', 'molesto', 'inconforme', 'insatisfecho', 'descontento',
  'mal servicio', 'pésimo', 'terrible', 'horrible', 'desastre', 'vergüenza',
  'no me gusta', 'deficiente', 'irregular', 'inadecuado', 'pésima atención',
  'maltrato', 'grosería', 'mal humor', 'indolente', 'negligencia',
  'me quejo', 'presento queja', 'formalizo queja', 'reclamo mi derecho'
];

const KEYWORDS_RECLAMO = [
  'reclamo', 'reclamación', 'devolución', 'reembolso', 'dinero', 'pago',
  'factura', 'cobro', 'indebido', 'error', 'falla', 'defecto', 'daño',
  'producto defectuoso', 'no funciona', 'no sirve', 'avería', 'desperfecto',
  'garantía', 'incumplimiento', 'promesa', 'compromiso', 'plazo',
  'entrega tardía', 'no llegó', 'no recibí', 'faltante', 'incompleto',
  'cobro excesivo', 'sobreprecio', 'estafa', 'fraude', 'engaño',
  'me deben', 'no me devuelven', 'no hay respuesta'
];

const KEYWORDS_SUGERENCIA = [
  'sugerencia', 'sugiero', 'propongo', 'propuesta', 'idea', 'mejora',
  'recomendación', 'opinión', 'comentario', 'sería bueno', 'podrían',
  'sería excelente', 'les recomiendo', 'mi propuesta', 'agregar',
  'implementar', 'nueva funcionalidad', 'cambio', 'modificación',
  'para mejorar', 'constructivo', 'aporte', 'innovación'
];

// Palabras clave para prioridad alta
const KEYWORDS_PRIORIDAD_ALTA = [
  'urgente', 'urgencia', 'inmediato', 'ya', 'ahora', 'rápido', 'pronto',
  'emergencia', 'crítico', 'grave', 'serio', 'importante', 'prioridad',
  'no puedo esperar', 'mañana', 'hoy', 'esta semana', 'inminente',
  'perjuicio', 'daño mayor', 'pérdida', 'seguridad', 'riesgo',
  'salud', 'vida', 'integridad', 'peligro', 'amenaza',
  'bloqueado', 'sin servicio', 'no funciona nada', 'caído'
];

// Jerga local colombiana/frases del área de Cúcuta
const JERGA_LOCAL = {
  urgente: ['¡ya pues!', 'de una', 'rápido pues', 'con toda', 'de urgencias'],
  queja: ['qué rabia', 'qué pena', 'qué vergüenza', 'no puede ser', 'injusto'],
  negacion: ['nada que ver', 'no funciona', 'no sirve pa nada', 'chimbísimo'],
  solicitud: ['me colabora', 'me hace el favor', 'porfa', 'le agradezco']
};

/**
 * Clasifica un texto de PQRS y determina su tipo y prioridad
 */
export function clasificarPQRS(texto: string): ClasificacionResult {
  const textoLower = texto.toLowerCase();
  const keywords: string[] = [];
  
  // Contar coincidencias por tipo
  const scores = {
    Peticion: contarCoincidencias(textoLower, KEYWORDS_PETICION),
    Queja: contarCoincidencias(textoLower, KEYWORDS_QUEJA),
    Reclamo: contarCoincidencias(textoLower, KEYWORDS_RECLAMO),
    Sugerencia: contarCoincidencias(textoLower, KEYWORDS_SUGERENCIA)
  };
  
  // Agregar jerga local a los scores
  scores.Queja += contarCoincidencias(textoLower, JERGA_LOCAL.queja) * 0.5;
  scores.Peticion += contarCoincidencias(textoLower, JERGA_LOCAL.solicitud) * 0.5;
  
  // Determinar tipo con mayor score
  let tipo: TipoPQRS = 'Peticion';
  let maxScore = scores.Peticion;
  
  for (const [key, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      tipo = key as TipoPQRS;
    }
  }
  
  // Si no hay coincidencias claras, default a Peticion
  if (maxScore === 0) {
    tipo = 'Peticion';
  }
  
  // Determinar prioridad
  const prioridadScore = contarCoincidencias(textoLower, KEYWORDS_PRIORIDAD_ALTA) +
    contarCoincidencias(textoLower, JERGA_LOCAL.urgente);
  
  let prioridad: Prioridad = 'Media';
  if (prioridadScore >= 3) {
    prioridad = 'Alta';
  } else if (prioridadScore === 0 && maxScore < 2) {
    prioridad = 'Baja';
  }
  
  // Calcular confianza (0-100%)
  const totalKeywords = KEYWORDS_PETICION.length + KEYWORDS_QUEJA.length + 
    KEYWORDS_RECLAMO.length + KEYWORDS_SUGERENCIA.length;
  const confidence = Math.min(95, Math.round((maxScore / 5) * 100));
  
  // Extraer keywords encontradas
  const allKeywords = [...KEYWORDS_PETICION, ...KEYWORDS_QUEJA, 
    ...KEYWORDS_RECLAMO, ...KEYWORDS_SUGERENCIA];
  for (const keyword of allKeywords) {
    if (textoLower.includes(keyword.toLowerCase())) {
      keywords.push(keyword);
    }
  }
  
  return {
    tipo,
    prioridad,
    confidence: Math.max(50, confidence),
    keywords: keywords.slice(0, 5)
  };
}

/**
 * Cuenta coincidencias de keywords en el texto
 */
function contarCoincidencias(texto: string, keywords: string[]): number {
  let count = 0;
  for (const keyword of keywords) {
    if (texto.includes(keyword.toLowerCase())) {
      count++;
    }
  }
  return count;
}

/**
 * Genera un número de radicado único
 * Formato: PQRS-YYYY-NNNN (año y consecutivo)
 */
export function generarNumeroRadicado(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `PQRS-${year}-${random}`;
}

/**
 * Calcula la fecha límite de respuesta según el tipo de PQRS
 * Basado en la normatividad colombiana
 */
export function calcularFechaLimite(tipo: TipoPQRS): Date {
  const hoy = new Date();
  let dias = 15; // Default: 15 días hábiles
  
  switch (tipo) {
    case 'Peticion':
      dias = 15; // 15 días hábiles
      break;
    case 'Queja':
      dias = 15;
      break;
    case 'Reclamo':
      dias = 15;
      break;
    case 'Sugerencia':
      dias = 30; // Las sugerencias tienen más tiempo
      break;
  }
  
  // Calcular días hábiles (simplificado: agregar días calendario + margen)
  const fechaLimite = new Date(hoy);
  fechaLimite.setDate(fechaLimite.getDate() + dias + Math.floor(dias * 0.4)); // +40% para fines de semana
  
  return fechaLimite;
}

/**
 * Detecta si el texto contiene información sensible
 */
export function detectarInformacionSensible(texto: string): {
  tieneInfoSensible: boolean;
  tipos: string[];
} {
  const tipos: string[] = [];
  
  // Patrones de información sensible
  const patrones = {
    cedula: /\b\d{7,10}\b/g,
    telefono: /\b3\d{9}\b/g,
    email: /\b[\w.-]+@[\w.-]+\.\w+\b/g,
    direccion: /(calle|carrera|av|avenida|transversal|diagonal|#|no\.?|n°)\s*\d+/gi,
    cuenta: /\b\d{10,20}\b/g
  };
  
  if (patrones.cedula.test(texto)) tipos.push('Posible cédula');
  if (patrones.telefono.test(texto)) tipos.push('Teléfono celular');
  if (patrones.email.test(texto)) tipos.push('Email');
  if (patrones.direccion.test(texto)) tipos.push('Dirección');
  if (patrones.cuenta.test(texto)) tipos.push('Posible número de cuenta');
  
  return {
    tieneInfoSensible: tipos.length > 0,
    tipos
  };
}
