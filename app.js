let deferredPrompt = null;
const installBtn = document.getElementById('installBtn');
const splash = document.getElementById('splash');
const app = document.getElementById('app');

window.addEventListener('DOMContentLoaded', () => {
  
  setTimeout(() => {
    splash.style.display = 'none';
    app.style.display = 'block';
  }, 700);

  // Simulación de petición para verificar offline fallback
  document.getElementById('offlineTest').addEventListener('click', async () => {
    try {
      const r = await fetch('/some-nonexistent-resource.json');
      document.getElementById('result').textContent = 'Respuesta: ' + (await r.text());
    } catch (e) {
      document.getElementById('result').textContent = 'Fallo de red (esperado si estás offline) — se probará el fallback.';
    }
  });
});

// Service worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/service-worker.js')
    .then(reg => console.log('Service Worker registrado:', reg.scope))
    .catch(err => console.warn('Registro SW falló:', err));
}

// Manejo de instalación (Chrome)
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = 'inline-block';
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  console.log('Choice result:', choice);
  deferredPrompt = null;
  installBtn.style.display = 'none';
});

// Evento instalado
window.addEventListener('appinstalled', () => {
  console.log('App instalada');
  installBtn.style.display = 'none';
});
