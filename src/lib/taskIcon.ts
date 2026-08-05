// Ícono automático para una rutina cuando el padre/madre no sube una imagen
// propia — busca palabras clave conocidas en el nombre; si no encuentra
// ninguna, elige un emoji genérico de forma estable (no cambia en cada
// render), a partir del id de la rutina.

const TASK_ICON_MAP: { keywords: string[]; emoji: string }[] = [
  // Higiene
  { keywords: ['diente', 'cepillar'], emoji: '🪥' },
  { keywords: ['banar', 'bano', 'ducha'], emoji: '🛁' },
  { keywords: ['peinar', 'pelo', 'cabello'], emoji: '💇' },
  { keywords: ['mano'], emoji: '🧼' },
  { keywords: ['unas'], emoji: '💅' },
  { keywords: ['crema'], emoji: '🧴' },
  // Comidas
  { keywords: ['desayuno', 'desayunar'], emoji: '🥣' },
  { keywords: ['almuerzo', 'almorzar', 'comida', 'comer'], emoji: '🍽️' },
  { keywords: ['cena', 'cenar'], emoji: '🍲' },
  { keywords: ['merienda', 'lonchera', 'snack'], emoji: '🍎' },
  { keywords: ['agua'], emoji: '💧' },
  // Colegio / estudio
  { keywords: ['colegio', 'escuela', 'clase'], emoji: '🏫' },
  { keywords: ['mochila'], emoji: '🎒' },
  { keywords: ['tarea', 'deberes'], emoji: '📓' },
  { keywords: ['leer', 'lectura', 'libro'], emoji: '📚' },
  { keywords: ['estudiar'], emoji: '✏️' },
  // Dormir / descanso
  { keywords: ['dormir', 'cama', 'siesta', 'descansar'], emoji: '😴' },
  { keywords: ['pijama'], emoji: '🌙' },
  { keywords: ['despertar'], emoji: '⏰' },
  // Juego / ocio
  { keywords: ['jugar', 'juego'], emoji: '🧸' },
  { keywords: ['television', 'tv', 'tablet', 'pantalla'], emoji: '📺' },
  { keywords: ['videojuego'], emoji: '🎮' },
  { keywords: ['dibujar', 'pintar'], emoji: '🎨' },
  { keywords: ['musica'], emoji: '🎵' },
  // Orden / hogar
  { keywords: ['ordenar', 'recoger', 'limpiar'], emoji: '🧹' },
  { keywords: ['ropa', 'vestir', 'cambiarme', 'cambiar'], emoji: '👕' },
  { keywords: ['zapato'], emoji: '👟' },
  // Otros
  { keywords: ['ejercicio', 'deporte'], emoji: '⚽' },
  { keywords: ['perro', 'gato', 'mascota'], emoji: '🐶' },
];

const FALLBACK_EMOJIS = ['⭐', '🌟', '✨', '🎈', '🦄', '🌈'];

// Quita los acentos (marcas diacríticas combinantes, U+0300–U+036F) después
// de descomponer el texto — comparación numérica para no depender de
// insertar el carácter Unicode literal en el código fuente.
function normalize(text: string): string {
  const decomposed = text.toLowerCase().normalize('NFD');
  let result = '';
  for (let i = 0; i < decomposed.length; i++) {
    const code = decomposed.charCodeAt(i);
    if (code < 0x0300 || code > 0x036f) {
      result += decomposed[i];
    }
  }
  return result;
}

// Compara contra el INICIO de cada palabra (no contra cualquier parte del
// texto) para que, por ejemplo, la palabra clave "unas" (uñas) no haga match
// dentro de "desayunar" — pero sigue encontrando plurales como "dientes"
// a partir de la palabra clave "diente".
function hasWord(text: string, keyword: string): boolean {
  const words = text.split(/[^a-z0-9]+/);
  return words.some((word) => word.startsWith(keyword));
}

export function pickTaskEmoji(name: string, seed: string): string {
  const normalized = normalize(name);

  for (const entry of TASK_ICON_MAP) {
    if (entry.keywords.some((keyword) => hasWord(normalized, keyword))) {
      return entry.emoji;
    }
  }

  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return FALLBACK_EMOJIS[hash % FALLBACK_EMOJIS.length];
}
