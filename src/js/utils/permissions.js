/**
 * Утилиты для работы с разрешениями браузера.
 * JS не может выдать разрешение — он может только прочитать состояние
 * и подсказать пользователю, что делать.
 */

const LABELS_DATIVE = {
  geolocation: 'геолокации',
  microphone: 'микрофону',
  camera: 'камере',
};

const LABELS_NOMINATIVE = {
  geolocation: 'геолокация',
  microphone: 'микрофон',
  camera: 'камера',
};

const LABELS_DEVICE_DATIVE = {
  geolocation: 'геолокации',
  microphone: 'микрофону',
  camera: 'камере',
};

export async function getPermissionState(name) {
  if (!navigator.permissions || !navigator.permissions.query) {
    return 'unknown';
  }
  try {
    const status = await navigator.permissions.query({ name });
    return status.state; // 'granted' | 'denied' | 'prompt'
  } catch (_) {
    // Chrome не поддерживает query для camera/microphone — вернёт TypeError
    return 'unknown';
  }
}

export function detectBrowser() {
  const ua = navigator.userAgent;
  if (/Firefox\//.test(ua)) return 'firefox';
  if (/YaBrowser\//.test(ua)) return 'yandex';
  if (/Edg\//.test(ua)) return 'edge';
  if (/OPR\//.test(ua)) return 'opera';
  if (/Chrome\//.test(ua)) return 'chrome';
  return 'other';
}

export function isPermissionDeniedError(err) {
  if (!err) return false;
  if (err.code === 1) return true; // GeolocationPositionError: PERMISSION_DENIED
  const name = err.name || '';
  return name === 'NotAllowedError' || name === 'PermissionDeniedError';
}

export function isUnsupportedError(err) {
  return Boolean(err) && err.name === 'NotSupportedError';
}

/**
 * Возвращает { intro: string, steps: string[] }.
 * intro — «В настройках браузера заблокирован доступ к …»
 * steps — инструкция по шагам для конкретного браузера.
 *
 * Для reason === 'unsupported' steps пустой, intro — про неподдержку.
 */
export function getUnlockInstructions(name, reason = 'denied') {
  const nominative = LABELS_NOMINATIVE[name] || name;

  if (reason === 'unsupported') {
    return {
      intro: `Функция «${nominative}» не поддерживается в этом браузере. Используйте актуальные Chrome, Firefox или Яндекс Браузер.`,
      steps: [],
    };
  }

  const dative = LABELS_DATIVE[name] || name;
  const deviceDative = LABELS_DEVICE_DATIVE[name] || name;
  const browser = detectBrowser();
  const intro = `В настройках браузера заблокирован доступ к ${dative}.`;

  if (browser === 'firefox') {
    return {
      intro,
      steps: [
        'Нажмите на кнопку меню (три полосы) в правом верхнем углу и выберите «Настройки».',
        'Перейдите в раздел «Приватность и защита».',
        `Прокрутите страницу до блока «Разрешения» и нажмите «Настройки…» напротив пункта «${nominative}».`,
        'В открывшемся окне найдите адрес этого сайта и нажмите «Удалить сайт», чтобы сбросить блокировку. Либо выберите в выпадающем списке «Спрашивать» и нажмите «Сохранить изменения».',
        'Обновите страницу и нажмите «Попробовать снова».',
      ],
    };
  }

  if (browser === 'yandex') {
    return {
      intro,
      steps: [
        'Нажмите на кнопку меню (три полосы) в правом верхнем углу и выберите «Настройки».',
        'В левом меню нажмите «Сайты».',
        'Прокрутите вниз до блока «Расширенные настройки сайтов» и нажмите на него.',
        `В разделе «Доступ к ${deviceDative}» выберите ваше устройство.`,
        'В открывшемся окне найдите адрес этого сайта на вкладке «Запрещён», наведите на него курсор и нажмите «Удалить».',
        'Обновите страницу и нажмите «Попробовать снова».',
      ],
    };
  }

  if (browser === 'edge') {
    return {
      intro,
      steps: [
        `Откройте новую вкладку и вставьте в адресную строку: edge://settings/content/${name}`,
        'В разделе «Разрешено» нажмите «Добавить».',
        'Введите адрес вашего сайта (например, localhost:8080) и нажмите «Добавить».',
        'Вернитесь на страницу и нажмите «Попробовать снова».',
      ],
    };
  }

  if (browser === 'opera') {
    return {
      intro,
      steps: [
        `Откройте новую вкладку и вставьте в адресную строку: opera://settings/content/${name}`,
        'В разделе «Разрешено» нажмите «Добавить».',
        'Введите адрес вашего сайта (например, localhost:8080) и нажмите «Добавить».',
        'Вернитесь на страницу и нажмите «Попробовать снова».',
      ],
    };
  }

  if (browser === 'chrome') {
    return {
      intro,
      steps: [
        `Откройте новую вкладку и вставьте в адресную строку: chrome://settings/content/${name}`,
        'В разделе «Разрешено» нажмите «Добавить».',
        'Введите адрес вашего сайта (например, localhost:8080) и нажмите «Добавить».',
        'Вернитесь на страницу и нажмите «Попробовать снова».',
      ],
    };
  }

  return {
    intro,
    steps: [
      'Откройте настройки браузера.',
      `Найдите раздел с разрешениями для сайтов (доступ к ${dative}).`,
      'Добавьте адрес этого сайта в список «Разрешено».',
      'Обновите страницу и нажмите «Попробовать снова».',
    ],
  };
}

/**
 * Для целей тестирования: если разрешение уже выдано, подсказываем,
 * как его сбросить, чтобы браузер снова показал диалог.
 */
export async function warnIfPermissionAlreadyGranted(
  names = ['geolocation', 'microphone', 'camera'],
) {
  const states = await Promise.all(names.map((name) => getPermissionState(name)));
  const granted = names.filter((_, i) => states[i] === 'granted');

  if (granted.length === 0) return;

  const list = granted.join(', ');
  // eslint-disable-next-line no-console
  console.warn(
    `[Timeline] Разрешение уже выдано для: ${list}. ` +
      'Чтобы браузер снова показал диалог, сбросьте разрешения в настройках или откройте страницу в инкогнито.',
  );

  const banner = document.createElement('div');
  banner.className = 'permission-warning';
  banner.textContent = `Разрешение уже выдано (${list}). Для чистого теста сбросьте его в настройках браузера или откройте страницу в инкогнито.`;
  document.body.appendChild(banner);
  setTimeout(() => banner.remove(), 8000);
}