import parseCoordinates from '../src/js/utils/coordinates';

describe('parseCoordinates', () => {
  const expected = { latitude: 51.50851, longitude: -0.12572 };

  test('пробел после запятой', () => {
    expect(parseCoordinates('51.50851, -0.12572')).toEqual(expected);
  });

  test('без пробела', () => {
    expect(parseCoordinates('51.50851,-0.12572')).toEqual(expected);
  });

  test('в квадратных скобках', () => {
    expect(parseCoordinates('[51.50851, -0.12572]')).toEqual(expected);
  });

  test('нормализует unicode-минус', () => {
    expect(parseCoordinates('51.50851, \u22120.12572')).toEqual(expected);
  });

  test('бросает исключение на мусорном вводе', () => {
    expect(() => parseCoordinates('не координаты')).toThrow();
  });

  test('бросает исключение, если одно значение', () => {
    expect(() => parseCoordinates('51.50851')).toThrow();
  });

  test('бросает исключение при выходе за диапазон', () => {
    expect(() => parseCoordinates('120, 200')).toThrow();
  });
});