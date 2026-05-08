// fix-login.js - VERSIÓN CORREGIDA (sin loops)
(function() {
  'use strict';

  // Evitar múltiples ejecuciones
  if (window.__fixLoginApplied) return;
  window.__fixLoginApplied = true;

  // 1. Limpiar datos corruptos
  try {
    const keysToClear = [
      'alumnos_v2', 'materias', 'calificaciones',
      'alumnoIdCounter', 'materiaIdCounter', 'calificacionIdCounter',
      'sesion_active', 'sesion_usuario', 'sesion_time'
    ];
    keysToClear.forEach(key => {
      try { localStorage.removeItem(key); } catch (e) {}
      try { sessionStorage.removeItem(key); } catch (e) {}
    });
  } catch (e) {
    console.warn('Error limpiando storage:', e);
  }

  // 2. Establecer sesión válida
  try {
    sessionStorage.setItem('sesion_active', 'true');
    sessionStorage.setItem('sesion_usuario', 'profesor');
    sessionStorage.setItem('sesion_time', new Date().toISOString());
  } catch (e) {
    console.warn('Error estableciendo sesión:', e);
  }

  // 3. NO RECARGAR - dejar que app.js maneje todo
  console.log('✅ Login preestablecido. Sistema listo.');
})();