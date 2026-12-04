/**
 * Парсит координаты из пользовательского ввода.
 * Поддерживаемые форматы:
 *   51.50851, -0.12572
 *   51.50851,-0.12572
 *   [51.50851, -0.12572]
 * Кидает исключение при некорректном вводе — используйте его
 * для валидации поля ввода.
 */
export default function parseCoordinates(raw) {
  if (typeof raw !== 'string') {
    throw new Error('Ожидается строка');
  }

  // Нормализуем «юникодные» минусы и тире к обычному дефису
  let str = raw.replace(/[\u2010-\u2015\u2212]/g, '-').trim();

  // Убираем квадратные скобки, если есть
  str = str.replace(/^\[\s*/, '').replace(/\s*\]$/, '').trim();

  const parts = str.split(',').map((p) => p.trim());

  if (parts.length !== 2) {
    throw new Error('Ожидается формат: "широта, долгота"');
  }

  const latitude = Number(parts[0]);
  const longitude = Number(parts[1]);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Координаты должны быть числами');
  }
  if (latitude < -90 || latitude > 90) {
    throw new Error('Широта должна быть в диапазоне -90…90');
  }
  if (longitude < -180 || longitude > 180) {
    throw new Error('Долгота должна быть в диапазоне -180…180');
  }

  return { latitude, longitude };
}