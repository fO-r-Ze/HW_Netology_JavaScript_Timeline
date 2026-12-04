export default function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      const err = new Error('Geolocation API не поддерживается');
      err.name = 'NotSupportedError';
      reject(err);
      return;
    }

    const attempt = (options) =>
      new Promise((res, rej) => {
        navigator.geolocation.getCurrentPosition(
          (pos) =>
            res({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            }),
          (e) => {
            const err = new Error(e.message || 'Не удалось получить координаты');
            err.code = e.code;
            rej(err);
          },
          options,
        );
      });

    (async () => {
      try {
        // 1) Пробуем «точно» (GPS), быстро — 5 сек
        resolve(
          await attempt({
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0,
          }),
        );
      } catch (e1) {
        // Если разрешение запрещено — сразу наверх, без второй попытки
        if (e1.code === 1) {
          reject(e1);
          return;
        }
        try {
          // 2) Фолбэк: WiFi/IP — менее точно, но работает на десктопе
          resolve(
            await attempt({
              enableHighAccuracy: false,
              timeout: 10000,
              maximumAge: 60000,
            }),
          );
        } catch (e2) {
          reject(e2);
        }
      }
    })();
  });
}