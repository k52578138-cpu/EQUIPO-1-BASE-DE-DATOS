// ========================================
// SISTEMA DE CONTROL ESCOLAR
// JavaScript Principal
// ========================================

// ========================================
// DATOS (Reemplazar con llamadas a tu API MySQL)
// ========================================
let alumnos = [];
let materias = [];
let calificaciones = [];

// IDs autoincrementales (en MySQL esto lo maneja la BD)
let alumnoIdCounter = 1;
let materiaIdCounter = 1;
let calificacionIdCounter = 1;

// ========================================
// VALIDACION DE CARRERAS
// ========================================
const VALID_CARRERAS_SIGLAS = new Set([
    'ITS', 'IAS', 'IMTC', 'IMC', 'ISC', 'LAE', 'LCC', 'LAD', 'LCE', 'LI', 'IM', 'IR',
    'IMA', 'IME', 'ING', 'LA', 'LC', 'LD', 'LE', 'II', 'III'
]);

// ========================================
// PERSISTENCIA DE DATOS (LocalStorage)
// ========================================
function guardarDatos() {
    try {
        localStorage.setItem('alumnos_v2', JSON.stringify(alumnos));
        localStorage.setItem('materias', JSON.stringify(materias));
        localStorage.setItem('calificaciones', JSON.stringify(calificaciones));
        localStorage.setItem('alumnoIdCounter', alumnoIdCounter.toString());
        localStorage.setItem('materiaIdCounter', materiaIdCounter.toString());
        localStorage.setItem('calificacionIdCounter', calificacionIdCounter.toString());
    } catch (error) {
        console.error('Error al guardar datos:', error);
        showToast('Error al guardar datos', 'error');
    }
}

function cargarDatos() {
    try {
        const alumnosData = localStorage.getItem('alumnos_v2');
        const materiasData = localStorage.getItem('materias');
        const calificacionesData = localStorage.getItem('calificaciones');
        const alumnoIdData = localStorage.getItem('alumnoIdCounter');
        const materiaIdData = localStorage.getItem('materiaIdCounter');
        const calificacionIdData = localStorage.getItem('calificacionIdCounter');

        if (alumnosData) {
            alumnos = JSON.parse(alumnosData);
            // Limpiar datos corruptos (alumnos sin matricula o numeroLista)
            alumnos = alumnos.filter(a => a && a.matricula !== undefined && a.numeroLista !== undefined);
        }
        if (materiasData) materias = JSON.parse(materiasData);
        if (calificacionesData) calificaciones = JSON.parse(calificacionesData);
        if (alumnoIdData) alumnoIdCounter = parseInt(alumnoIdData);
        if (materiaIdData) materiaIdCounter = parseInt(materiaIdData);
        if (calificacionIdData) calificacionIdCounter = parseInt(calificacionIdData);
    } catch (error) {
        console.error('Error al cargar datos:', error);
        showToast('Error al cargar datos guardados', 'error');
    }
}


function archivoABase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

// ========================================
// INICIALIZACION
// ========================================
function initApp() {
    checkLogin(); // Verificar si hay sesion activa
    cargarDatos(); // Cargar datos guardados
    initNavigation();
    initMenuToggle();
    loadInitialData();
    updateDashboard();

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', login);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// ========================================
// LOGIN / LOGOUT
// ========================================

// Credenciales de ejemplo (reemplazar con API/MySQL despues)
const CREDENCIALES_VALIDAS = {
    usuario: 'profesor',
    password: '123456'
};

function checkLogin() {
    const sesion = sessionStorage.getItem('sesion_active');
    const usuario = sessionStorage.getItem('sesion_usuario');
    
    if (sesion === 'true' && usuario) {
        mostrarApp();
    } else {
        mostrarLogin();
    }
}

function login(event) {
    event.preventDefault();
    
    const usuario = document.getElementById('login-usuario').value.trim();
    const password = document.getElementById('login-password').value.trim();
    
    if (!usuario || !password) {
        alert('Ingrese usuario y contraseña');
        return;
    }
    
    // Validar credenciales (aqui conectar con tu API/MySQL)
    // Por ahora usa las credenciales de ejemplo
    if (usuario.toLowerCase() === CREDENCIALES_VALIDAS.usuario.toLowerCase() && password === CREDENCIALES_VALIDAS.password) {
        sessionStorage.setItem('sesion_active', 'true');
        sessionStorage.setItem('sesion_usuario', usuario);
        sessionStorage.setItem('sesion_time', new Date().toISOString());
        
        document.getElementById('login-form').reset();
        mostrarApp();
    } else {
        alert('Usuario o contraseña incorrectos');
    }
}

function logout() {
    if (confirm('¿Estas seguro de cerrar sesion?')) {
        sessionStorage.removeItem('sesion_active');
        sessionStorage.removeItem('sesion_usuario');
        sessionStorage.removeItem('sesion_time');
        
        alert('Sesion cerrada correctamente');
        mostrarLogin();
    }
}

function loginDirecto() {
    sessionStorage.setItem('sesion_active', 'true');
    sessionStorage.setItem('sesion_usuario', 'profesor');
    sessionStorage.setItem('sesion_time', new Date().toISOString());
    
    mostrarApp();
}

function mostrarLogin() {
    const loginPanel = document.getElementById('login-panel');
    const appContent = document.getElementById('app-content');
    
    loginPanel.classList.remove('hidden');
    appContent.classList.add('hidden');
}

function mostrarApp() {
    const loginPanel = document.getElementById('login-panel');
    const appContent = document.getElementById('app-content');
    
    loginPanel.classList.add('hidden');
    appContent.classList.remove('hidden');
    
    // Mostrar bienvenida cuando ya esta adentro del panel
    const usuario = sessionStorage.getItem('sesion_usuario') || 'profesor';
    showToast('¡Bienvenido, ' + usuario + '!', 'success');
    
    // Actualizar año automaticamente
    const anioActual = new Date().getFullYear();
    const semesterBadge = document.getElementById('semester-badge');
    if (semesterBadge && semesterBadge.textContent === 'Cargando...') {
        semesterBadge.textContent = 'Enero - Junio ' + anioActual;
    }
}

function loadInitialData() {
    // Aqui puedes cargar datos iniciales desde tu API MySQL
    // Por ahora usamos datos de ejemplo
    
    // Ejemplo de carga desde API:
    // fetch('/api/alumnos')
    //     .then(res => res.json())
    //     .then(data => {
    //         alumnos = data;
    //         renderAlumnos();
    //     });
}

// ========================================
// NAVEGACION
// ========================================
function initNavigation() {
    const navItems = document.querySelectorAll('.tab-btn');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover activo de todos
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Activar el clickeado
            this.classList.add('active');
            
            // Mostrar seccion correspondiente
            const sectionId = this.dataset.tab;
            showSection(sectionId);
        });
    });
}

function showSection(sectionId) {
    // Ocultar todas las secciones
    const sections = document.querySelectorAll('.tab-content');
    sections.forEach(section => section.classList.remove('active'));
    
    // Mostrar la seccion objetivo
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Actualizar datos al mostrar seccion
        if (sectionId === 'dashboard') updateDashboard();
        if (sectionId === 'alumnos') renderAlumnos();
        if (sectionId === 'materias') renderMaterias();
        if (sectionId === 'calificaciones') {
            updateCalificacionSelects();
            renderCalificaciones();
        }
    }
    
    // Actualizar boton activo en el menu lateral
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === sectionId) {
            btn.classList.add('active');
        }
    });
}

function initMenuToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
        
        // Cerrar sidebar al hacer click fuera
        document.addEventListener('click', function(e) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
    }
}

function editSemester() {
    const currentSemester = document.getElementById('semester-badge').textContent;
    const newSemester = prompt('Editar Semestre:', currentSemester);
    if (newSemester && newSemester !== currentSemester) {
        document.getElementById('semester-badge').textContent = newSemester;
        showToast('Semestre actualizado', 'success');
    }
}

// ========================================
// MODALES
// ========================================
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    
    // Limpiar formularios
    if (modalId === 'modal-alumno') {
        document.getElementById('form-alumno').reset();
        document.getElementById('alumno-id').value = '';
        document.getElementById('modal-alumno-titulo').textContent = 'Agregar Alumno';
    }
    
    if (modalId === 'modal-materia') {
        document.getElementById('form-materia').reset();
        document.getElementById('materia-id').value = '';
        document.getElementById('modal-materia-titulo').textContent = 'Agregar Materia';
    }
    
    if (modalId === 'modal-calificacion') {
        document.getElementById('form-calificacion').reset();
        document.getElementById('calificacion-id').value = '';
        document.getElementById('modal-calificacion-titulo').textContent = 'Nueva Calificacion';
        document.getElementById('preview-promedio').textContent = '0.00';
        document.getElementById('preview-oportunidad').textContent = '-';
        document.getElementById('preview-oportunidad').className = 'preview-badge';
    }
}

// ========================================
// ALUMNOS
// ========================================
async function saveAlumno(event) {
    try {
        event.preventDefault();
        
        const id = document.getElementById('alumno-id').value;
        const nombre = document.getElementById('alumno-nombre').value.trim();
        const numeroLista = document.getElementById('alumno-numero-lista').value.trim();
        const matricula = document.getElementById('alumno-matricula').value.trim();
        
        if (!nombre || !numeroLista || !matricula) {
            showToast('Completa todos los campos', 'error');
            return;
        }
        
        if (id) {
            // Editar alumno existente
            const index = alumnos.findIndex(a => a.id === parseInt(id));
            if (index !== -1) {
                alumnos[index].nombre = nombre;
                alumnos[index].numeroLista = numeroLista;
                alumnos[index].matricula = matricula;
            }
            showToast('Alumno actualizado correctamente', 'success');
        } else {
            // Nuevo alumno
            const nuevoAlumno = {
                id: alumnoIdCounter++,
                numeroLista: numeroLista,
                nombre: nombre,
                matricula: matricula
            };
            alumnos.push(nuevoAlumno);
            showToast('Alumno agregado correctamente', 'success');
        }
        
        guardarDatos(); // Guardar en LocalStorage
        closeModal('modal-alumno');
        renderAlumnos();
        updateDashboard();
    } catch (error) {
        console.error('Error en saveAlumno:', error);
        showToast('Error al guardar: ' + error.message, 'error');
    }
}

function editAlumno(id) {
    const alumno = alumnos.find(a => a.id === id);
    if (alumno) {
        document.getElementById('alumno-id').value = alumno.id;
        document.getElementById('alumno-nombre').value = alumno.nombre;
        document.getElementById('alumno-numero-lista').value = alumno.numeroLista || '';
        document.getElementById('alumno-matricula').value = alumno.matricula || '';
        document.getElementById('modal-alumno-titulo').textContent = 'Editar Alumno';
        openModal('modal-alumno');
    }
}

function deleteAlumno(id) {
    if (confirm('¿Esta seguro de eliminar este alumno?')) {
        alumnos = alumnos.filter(a => a.id !== id);
        // Eliminar calificaciones asociadas
        calificaciones = calificaciones.filter(c => c.alumnoId !== id);
        
        showToast('Alumno eliminado', 'success');
        guardarDatos(); // Guardar en LocalStorage
        renderAlumnos();
        updateDashboard();
        
        // Aqui puedes eliminar en tu API MySQL:
        // fetch(`/api/alumnos/${id}`, { method: 'DELETE' });
    }
}

function extraerSiglasDelNombreCompleto(nombreCompleto) {
    if (!nombreCompleto || typeof nombreCompleto !== 'string') return '';
    
    const nombreLimpio = nombreCompleto.trim();
    // Buscar siglas al inicio: IMTC, ITS, IME, IASI, IMA, IAS (3-4 letras mayúsculas)
    const matchInicio = nombreLimpio.match(/^([A-Z]{3,4})\s+/);
    if (matchInicio) {
        const siglas = matchInicio[1];
        if (VALID_CARRERAS_SIGLAS.has(siglas)) {
            return siglas;
        }
    }
    return '';
}

function getValidCareerSiglas(carreraTexto, nombreCompleto = '') {
    if (!carreraTexto || typeof carreraTexto !== 'string') {
        // Si no hay carreraTexto, intentar extraer del nombre
        return extraerSiglasDelNombreCompleto(nombreCompleto);
    }
    
    const siglas = obtenerInicialesCarreraSiglas(carreraTexto).trim().toUpperCase();
    
    // Si las siglas generadas están en VALID_CARRERAS_SIGLAS, las retornamos
    if (VALID_CARRERAS_SIGLAS.has(siglas)) {
        return siglas;
    }
    
    // Si ITS está explícitamente en el texto de carrera
    if (/\bITS\b/i.test(carreraTexto)) {
        return 'ITS';
    }
    
    // Fallback: intentar extraer del nombre si se proporciona
    if (nombreCompleto) {
        return extraerSiglasDelNombreCompleto(nombreCompleto);
    }
    
    return ''; // Solo carreras válidas o nada
}

function escapeRegExp(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Iniciales desde el texto de carrera (ej. "Ingeniería en Sistemas" -> "IES")
// Si la carrera ya viene como siglas (ej. "ING"), regresa eso en mayúsculas.
function obtenerInicialesCarreraSiglas(carrera) {
    const s = (carrera ?? '').toString().trim();
    if (!s) return '';

    // Si ya parece siglas (2 a 6 letras)
    const siglasMatch = s.match(/^[A-ZÁÉÍÓÚÜÑ]{2,6}$/i);
    if (siglasMatch && !/\s/.test(s)) return s.toUpperCase();

    
    return s
        .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]/g, ' ')
        .split(/\s+/)
        .map(w => w.trim())
        .filter(Boolean)
        .slice(0, 4) // limita a 4 palabras por si es muy larga
        .map(w => w[0]?.toUpperCase() || '')
        .join('');
}


function extraerITSDesdeNombre(nombre) {
    const n = (nombre ?? '').toString().trim();
    if (!n) return '';

   
    const match = n.match(/\(?\s*ITS\s*\)?$/i);
    return match ? 'ITS' : '';
}


function limpiarNombreParaTabla(nombre, carrera) {
    let n = (nombre ?? '').toString().trim();
    if (!n) return n;

    n = n.replace(/\s+([A-ZÁÉÍÓÚÜÑ]{2,6})\s*$/gi, ' ').trim();  // "Nombre IME" -> "Nombre "
    n = n.replace(/\s*\(\s*([A-ZÁÉÍÓÚÜÑ]{2,6})\s*\)\s*$/gi, ' ').trim();  // "Nombre (IME)" -> "Nombre "
    
    for (const sigla of VALID_CARRERAS_SIGLAS) {
        n = n.replace(new RegExp(`\\s+${escapeRegExp(sigla)}\\s*$`, 'i'), ' ').trim();
        n = n.replace(new RegExp(`\\s*\\(${escapeRegExp(sigla)}\\s*\\)\\s*$`, 'i'), ' ').trim();
    }

    return n;
}

function renderAlumnos() {
    const tbody = document.getElementById('tabla-alumnos');
    
    if (alumnos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-table">No hay alumnos registrados</td></tr>';
        return;
    }
    
    const alumnosOrdenados = [...alumnos].sort((a, b) => {
        const numA = parseInt(a.numeroLista) || 0;
        const numB = parseInt(b.numeroLista) || 0;
        return numA - numB;
    });
    
    tbody.innerHTML = alumnosOrdenados.map(alumno => {
        // Usar promedio del Excel si existe, si no calcularlo
        let promedioGeneral = alumno.promedioGeneral || 0;
        if (!promedioGeneral && calificaciones.length > 0) {
            const califsAlumno = calificaciones.filter(c => c.alumnoId === alumno.id);
            if (califsAlumno.length > 0) {
                promedioGeneral = (califsAlumno.reduce((sum, c) => sum + c.promedio, 0) / califsAlumno.length).toFixed(2);
            }
        }
        
        let materiasInscritas = [];
        if (alumno.materiasInscritas && alumno.materiasInscritas.length > 0) {
            materiasInscritas = alumno.materiasInscritas;
        } else {
            const califsAlumno = calificaciones.filter(c => c.alumnoId === alumno.id);
            materiasInscritas = [...new Set(califsAlumno.map(c => {
                const mat = materias.find(m => m.id === c.materiaId);
                return mat ? mat.nombre : 'Desconocida';
            }))];
        }
        
        const materiasTexto = materiasInscritas.length > 0 
            ? `<span class="materias-tag" title="${materiasInscritas.join(', ')}">${materiasInscritas.length} materia(s)</span>`
            : '-';
        
        // Determinar la oportunidad mas baja del alumno
        let oportunidadAlumno = 'Sin calificaciones';
        let oportunidadClass = 'badge';
        if (promedioGeneral > 0) {
            if (promedioGeneral >= 70) {
                oportunidadAlumno = 'Primera';
                oportunidadClass = 'badge-primera';
            } else if (promedioGeneral >= 50) {
                oportunidadAlumno = 'Segunda';
                oportunidadClass = 'badge-segunda';
            } else {
                oportunidadAlumno = 'Tercera';
                oportunidadClass = 'badge-tercera';
            }
        }
        
        return `
        <tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${alumno.id}" data-type="alumnos" onchange="toggleRowSelection(this)"></td>
            <td>${alumno.numeroLista || '-'}</td>
            <td>${limpiarNombreParaTabla(alumno.nombre, alumno.carrera)}</td>
            <td>${alumno.matricula || '-'}</td>
            <td>${getValidCareerSiglas(alumno.carrera, alumno.nombre) || '-'}</td>
            <td>${materiasTexto}</td>
            <td>${promedioGeneral || '0.00'}</td>
            <td><span class="badge ${oportunidadClass}">${oportunidadAlumno}</span></td>
        </tr>
    `}).join('')
}

function filtrarAlumnos() {
    const searchTerm = document.getElementById('buscar-alumno').value.toLowerCase();
    const tbody = document.getElementById('tabla-alumnos');
    
    let filtered = alumnos.filter(a => 
        limpiarNombreParaTabla(a.nombre, a.carrera).toLowerCase().includes(searchTerm)
    );
    
    // Ordenar por numero de lista
    filtered.sort((a, b) => {
        const numA = parseInt(a.numeroLista) || 0;
        const numB = parseInt(b.numeroLista) || 0;
        return numA - numB;
    });
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-table">No se encontraron alumnos</td></tr>';
        return;
    }
    
    tbody.innerHTML = filtered.map(alumno => {
        // Usar promedio del Excel si existe, si no calcularlo
        let promedioGeneral = alumno.promedioGeneral || 0;
        if (!promedioGeneral && calificaciones.length > 0) {
            const califsAlumno = calificaciones.filter(c => c.alumnoId === alumno.id);
            if (califsAlumno.length > 0) {
                promedioGeneral = (califsAlumno.reduce((sum, c) => sum + c.promedio, 0) / califsAlumno.length).toFixed(2);
            }
        }
        
        // Materias inscritas: del Excel o de calificaciones
        let materiasInscritas = [];
        if (alumno.materiasInscritas && alumno.materiasInscritas.length > 0) {
            materiasInscritas = alumno.materiasInscritas;
        } else {
            const califsAlumno = calificaciones.filter(c => c.alumnoId === alumno.id);
            materiasInscritas = [...new Set(califsAlumno.map(c => {
                const mat = materias.find(m => m.id === c.materiaId);
                return mat ? mat.nombre : 'Desconocida';
            }))];
        }
        
        const materiasTexto = materiasInscritas.length > 0 
            ? `<span class="materias-tag" title="${materiasInscritas.join(', ')}">${materiasInscritas.length} materia(s)</span>`
            : '-';
        
        // Determinar la oportunidad mas baja del alumno
        let oportunidadAlumno = 'Sin calificaciones';
        let oportunidadClass = 'badge';
        if (promedioGeneral > 0) {
            if (promedioGeneral >= 70) {
                oportunidadAlumno = 'Primera';
                oportunidadClass = 'badge-primera';
            } else if (promedioGeneral >= 50) {
                oportunidadAlumno = 'Segunda';
                oportunidadClass = 'badge-segunda';
            } else {
                oportunidadAlumno = 'Tercera';
                oportunidadClass = 'badge-tercera';
            }
        }
        

        return `
        <tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${alumno.id}" data-type="alumnos" onchange="toggleRowSelection(this)"></td>
            <td>${alumno.numeroLista || '-'}</td>
            <td>${limpiarNombreParaTabla(alumno.nombre, alumno.carrera)}</td>
            <td>${alumno.matricula || '-'}</td>
            <td>${getValidCareerSiglas(alumno.carrera, alumno.nombre) || '-'}</td>
            <td>${materiasTexto}</td>
            <td>${promedioGeneral || '0.00'}</td>
            <td><span class="badge ${oportunidadClass}">${oportunidadAlumno}</span></td>
        </tr>
    `}).join('');

}

function ordenarAlumnos() {
    alumnos.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));
    guardarDatos();
    renderAlumnos();
    updateDashboard();
    showToast('Alumnos ordenados A-Z', 'success');
}

function guardarCalificacion(event) {
    event.preventDefault();
    const id = document.getElementById('calificacion-id').value;
    const alumnoId = parseInt(document.getElementById('calif-alumno').value, 10);
    const materiaId = parseInt(document.getElementById('calif-materia').value, 10);

    if (!alumnoId || !materiaId) {
        showToast('Selecciona alumno y materia para guardar la calificación', 'error');
        return;
    }

    const materia = materias.find(m => m.id === materiaId);
    if (!materia) {
        showToast('Materia no encontrada', 'error');
        return;
    }

    // Obtener criterios dinámicos
    const inputs = document.querySelectorAll('#calificaciones-inputs input[type="number"]');
    const criteriosCalif = [];
    let promedio = 0;
    
    inputs.forEach(input => {
        const nombre = input.dataset.nombre;
        const valor = parseFloat(input.value) || 0;
        const porcentaje = parseFloat(input.dataset.porcentaje) || 0;
        criteriosCalif.push({ nombre, valor, porcentaje });
        promedio += (valor * porcentaje / 100);
    });
    
    promedio = Math.round(promedio * 100) / 100;
    
    // Para compatibilidad con código existente:
    // - No dependemos solo del string "tarea"
    // - Normalizamos tildes (práctica -> practica)
    // - Evitamos `|| 0` cuando el dato existe pero vale 0 (usamos `??`)
    const normalizar = (s) =>
        (s ?? '')
            .toString()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();

    const tareasCriterio = criteriosCalif.find(c => {
        const n = normalizar(c.nombre);
        return /tarea|actividad|trabajo|proyecto|practi/.test(n);
    });

    const primerCriterio = criteriosCalif.find(c => {
        const n = normalizar(c.nombre);
        return /primer|1er|parcial\s*1|examen\s*1/.test(n);
    });

    const segundoCriterio = criteriosCalif.find(c => {
        const n = normalizar(c.nombre);
        return /segundo|2do|parcial\s*2|examen\s*2/.test(n);
    });

    const tareas = tareasCriterio?.valor ?? (criteriosCalif[0]?.valor ?? 0);
    const primerExamen = primerCriterio?.valor ?? (criteriosCalif[1]?.valor ?? 0);
    const segundoExamen = segundoCriterio?.valor ?? (criteriosCalif[2]?.valor ?? 0);

    let oportunidad = 'Tercera';
    if (promedio >= 70) oportunidad = 'Primera';
    else if (promedio >= 50) oportunidad = 'Segunda';

    const datosCalificacion = {
        alumnoId,
        materiaId,
        criterios: criteriosCalif,
        tareas,
        primerExamen,
        segundoExamen,
        promedio,
        oportunidad
    };

    if (id) {
        const calificacion = calificaciones.find(c => c.id === parseInt(id, 10));
        if (calificacion) {
            Object.assign(calificacion, datosCalificacion);
            showToast('Calificación actualizada', 'success');
        }
    } else {
        calificaciones.push({ id: calificacionIdCounter++, ...datosCalificacion });
        showToast('Calificación agregada', 'success');
    }

    guardarDatos();
    closeModal('modal-calificacion');
    renderCalificaciones();
    renderAlumnos();
    updateDashboard();
}

function renderCalificaciones() {
    const tbody = document.getElementById('tabla-calificaciones');
    if (!tbody) return;

    if (calificaciones.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-table">No hay calificaciones registradas</td></tr>';
        return;
    }

    tbody.innerHTML = calificaciones.map(calificacion => {
        const alumno = alumnos.find(a => a.id === calificacion.alumnoId) || { nombre: 'Desconocido' };
        const materia = materias.find(m => m.id === calificacion.materiaId) || { nombre: 'Desconocida' };
        return `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${calificacion.id}" data-type="calificaciones" onchange="toggleRowSelection(this)"></td>
                <td>${alumno.nombre}</td>
                <td>${materia.nombre}</td>
                <td>${calificacion.tareas}</td>
                <td>${calificacion.primerExamen}</td>
                <td>${calificacion.segundoExamen}</td>
                <td>${calificacion.promedio}</td>
                <td>${calificacion.oportunidad}</td>
            </tr>
        `;
    }).join('');
}

function filtrarCalificaciones() {
    const materiaId = document.getElementById('filtro-materia').value;
    const oportunidad = document.getElementById('filtro-oportunidad').value;
    const tbody = document.getElementById('tabla-calificaciones');
    
    let filtered = calificaciones;
    
    // Filtrar por materia
    if (materiaId) {
        filtered = filtered.filter(c => c.materiaId === parseInt(materiaId));
    }
    
    // Filtrar por oportunidad
    if (oportunidad) {
        filtered = filtered.filter(c => c.oportunidad === oportunidad);
    }
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-table">No se encontraron calificaciones</td></tr>';
        return;
    }
    
    tbody.innerHTML = filtered.map(calificacion => {
        const alumno = alumnos.find(a => a.id === calificacion.alumnoId) || { nombre: 'Desconocido' };
        const materia = materias.find(m => m.id === calificacion.materiaId) || { nombre: 'Desconocida' };
        return `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${calificacion.id}" data-type="calificaciones" onchange="toggleRowSelection(this)"></td>
                <td>${alumno.nombre}</td>
                <td>${materia.nombre}</td>
                <td>${calificacion.tareas}</td>
                <td>${calificacion.primerExamen}</td>
                <td>${calificacion.segundoExamen}</td>
                <td>${calificacion.promedio}</td>
                <td>${calificacion.oportunidad}</td>
            </tr>
        `;
    }).join('');
}

function editCalificacion(id) {
    const calificacion = calificaciones.find(c => c.id === id);
    if (!calificacion) return;

    document.getElementById('calificacion-id').value = calificacion.id;
    document.getElementById('calif-alumno').value = calificacion.alumnoId;
    document.getElementById('calif-materia').value = calificacion.materiaId;
    
    // Cargar criterios dinámicos
    cargarCriteriosCalificacion();
    
    // Si la calificación tiene criterios guardados, cargarlos
    if (calificacion.criterios && calificacion.criterios.length > 0) {
        calificacion.criterios.forEach((c, index) => {
            const input = document.getElementById(`calif-criterio-${index}`);
            if (input) input.value = c.valor;
        });
    } else {
        // Compatibilidad con datos antiguos
        const materia = materias.find(m => m.id === calificacion.materiaId);
        if (materia) {
            const criterios = materia.criterios || [
                { nombre: 'Tareas' },
                { nombre: '1er Examen' },
                { nombre: '2do Examen' }
            ];
            criterios.forEach((c, index) => {
                const input = document.getElementById(`calif-criterio-${index}`);
                if (input) {
                    if (c.nombre.toLowerCase().includes('tarea')) input.value = calificacion.tareas || 0;
                    else if (c.nombre.toLowerCase().includes('primer') || c.nombre.toLowerCase().includes('1er')) input.value = calificacion.primerExamen || 0;
                    else if (c.nombre.toLowerCase().includes('segundo') || c.nombre.toLowerCase().includes('2do')) input.value = calificacion.segundoExamen || 0;
                }
            });
        }
    }
    
    calcularPromedioDinamico();
    openModal('modal-calificacion');
}

function deleteCalificacion(id) {
    calificaciones = calificaciones.filter(c => c.id !== id);
    guardarDatos();
    renderCalificaciones();
    renderAlumnos();
    updateDashboard();
    showToast('Calificación eliminada', 'success');
}

function importarAlumnosDesdeExcel(file) {
    if (!file) {
        showToast('No se seleccionó archivo Excel', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            if (!rows || !rows.length) {
                showToast('Archivo Excel vacío', 'error');
                return;
            }

            const normalizar = (s) =>
                (s ?? '')
                    .toString()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLowerCase()
                    .trim();

            const firstRow = rows[0] || [];
            const headerText = firstRow.map(normalizar).filter(Boolean);

            const tieneEncabezado =
                headerText.some(h => h.includes('nombre') || h.includes('alumno') || h.includes('matricula') || h.includes('lista') || h.includes('promedio'));

            const dataStartIdx = tieneEncabezado ? 1 : 0;

            const headers = tieneEncabezado ? firstRow.map(h => normalizar(h)) : [];

            const map = {
                nombre: headers.findIndex(h => h.includes('nombre') || h.includes('name') || h.includes('alumno') || h.includes('alumnos')),
                matricula: headers.findIndex(h => h.includes('matricula') || h.includes('control') || h.includes('id') || h === 'num' || h.includes('numero')),
                numeroLista: headers.findIndex(h => h.includes('lista') || h.includes('no lista') || h.includes('num lista') || h.includes('orden') || h === '#'),
                promedio: headers.findIndex(h => h.includes('promedio') || h.includes('prom') || h.includes('calificacion') || h.includes('final')),
                materias: headers.findIndex(h => h.includes('materia') || h.includes('materias') || h.includes('asignatura') || h.includes('asignaturas')),
                carrera: headers.findIndex(h => h.includes('carrera') || h.includes('programa') || h.includes('licenciatura') || h.includes('ingenieria') || h.includes('especialidad'))
            };

            const idxPromedio = map.promedio !== -1 ? map.promedio : -1;
            const idxMaterias = map.materias !== -1 ? map.materias : -1;
            const idxCarrera = map.carrera !== -1 ? map.carrera : -1;

            const isGrupoFila = (txt) => {
                const n = (txt ?? '').toString().toLowerCase();
                return n.includes('grupo') || n.includes('clase') || n.includes('seccion') || n.includes('sección');
            };

            const looksLikeName = (v) => {
                const s = String(v ?? '').trim();
                if (!s || s.length < 3) return false;
                if (isGrupoFila(s)) return false;
                return /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(s);
            };

            const looksLikeMatricula = (v) => {
                const s = String(v ?? '').trim();
                if (!s || s.length < 2) return false;
                return /^[A-Za-z0-9\-]+$/.test(s) && /\d/.test(s);
            };

            const looksLikeNumeroLista = (v) => {
                const s = String(v ?? '').trim();
                return /^\d+$/.test(s) && parseInt(s, 10) > 0 && parseInt(s, 10) < 1000;
            };

            const looksLikeCarrera = (v) => {
                const s = String(v ?? '').trim();
                if (!s) return false;
                // Debe parecer texto de carrera: letras principalmente, sin ser nombre (no suele incluir 2-3 apellidos largos)
                // Evitamos que sea matrícula (con muchos dígitos) o números.
                if (!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(s)) return false;
                if (/\d{3,}/.test(s)) return false;
                // Longitud razonable para una carrera
                if (s.length < 3 || s.length > 40) return false;
                // Evitar materias típicas
                const n = s.toLowerCase();
                if (n.includes('materia') || n.includes('asignatura') || n.includes('grupo') || n.includes('seccion') || n.includes('sección')) return false;
                return true;
            };

            // Inferir índices si faltan por encabezado
            const colCount = Math.max(...rows.map(r => (r && r.length ? r.length : 0)), 0);
            let idxNombre = map.nombre !== -1 ? map.nombre : -1;
            let idxMatricula = map.matricula !== -1 ? map.matricula : -1;
            let idxLista = map.numeroLista !== -1 ? map.numeroLista : -1;
            let idxCarreraLocal = idxCarrera !== -1 ? idxCarrera : -1;

            if (colCount > 0) {
                const startScan = Math.min(dataStartIdx, rows.length - 1);
                const scanEnd = Math.min(rows.length, startScan + 50); // suficiente para inferir

                const scoreCol = (col, fn) => {
                    let score = 0;
                    for (let r = startScan; r < scanEnd; r++) {
                        if (fn(rows[r]?.[col])) score++;
                    }
                    return score;
                };

                if (idxNombre === -1) {
                    let bestCol = 0;
                    let bestScore = -1;
                    for (let c = 0; c < colCount; c++) {
                        const sc = scoreCol(c, looksLikeName);
                        if (sc > bestScore) {
                            bestScore = sc;
                            bestCol = c;
                        }
                    }
                    if (bestScore > 0) idxNombre = bestCol;
                }

                if (idxMatricula === -1) {
                    let bestCol = 0;
                    let bestScore = -1;
                    for (let c = 0; c < colCount; c++) {
                        const sc = scoreCol(c, looksLikeMatricula);
                        if (sc > bestScore) {
                            bestScore = sc;
                            bestCol = c;
                        }
                    }
                    if (bestScore > 0) idxMatricula = bestCol;
                }

                if (idxLista === -1) {
                    let bestCol = 0;
                    let bestScore = -1;
                    for (let c = 0; c < colCount; c++) {
                        const sc = scoreCol(c, looksLikeNumeroLista);
                        if (sc > bestScore) {
                            bestScore = sc;
                            bestCol = c;
                        }
                    }
                    if (bestScore > 0) idxLista = bestCol;
                }

                if (idxCarreraLocal === -1) {
                    let bestCol = 0;
                    let bestScore = -1;
                    for (let c = 0; c < colCount; c++) {
                        const sc = scoreCol(c, looksLikeCarrera);
                        if (sc > bestScore) {
                            bestScore = sc;
                            bestCol = c;
                        }
                    }
                    if (bestScore > 0) idxCarreraLocal = bestCol;
                }
            }

            if (idxNombre === -1) {
                showToast('No se pudo identificar la columna de nombre en el Excel', 'error');
                return;
            }

            const nuevosAlumnos = [];
            for (let i = dataStartIdx; i < rows.length; i++) {
                const row = rows[i];
                if (!row) continue;

                const nombre = String(row[idxNombre] ?? '').trim();
                if (!nombre || isGrupoFila(nombre)) continue;

                let matricula = idxMatricula !== -1 ? String(row[idxMatricula] ?? '').trim() : '';
                if (!matricula) matricula = 'AUTO-' + String(alumnoIdCounter++).padStart(4, '0');

                const numeroLista =
                    idxLista !== -1
                        ? (String(row[idxLista] ?? '').trim() || String(nuevosAlumnos.length + 1))
                        : String(nuevosAlumnos.length + 1);

                const promedioGeneral =
                    idxPromedio !== -1
                        ? (parseFloat(row[idxPromedio] ?? '') || 0)
                        : 0;

                const materiasInscritasRaw = idxMaterias !== -1 ? String(row[idxMaterias] ?? '').trim() : '';
                let materiasInscritas = [];
                if (materiasInscritasRaw) {
                    materiasInscritas = materiasInscritasRaw
                        .split(/[,;]/)
                        .map(m => m.trim())
                        .filter(Boolean);
                }

                const carreraRaw = idxCarreraLocal !== -1 ? String(row[idxCarreraLocal] ?? '').trim() : '';
                const carrera = carreraRaw || 'Sin especificar';

                nuevosAlumnos.push({
                    id: alumnoIdCounter++,
                    numeroLista,
                    nombre,
                    matricula,
                    carrera,
                    materiasInscritas,
                    promedioGeneral,
                    oportunidad: promedioGeneral >= 70 ? 'Primera' : promedioGeneral >= 50 ? 'Segunda' : 'Tercera'
                });
            }

            if (!nuevosAlumnos.length) {
                showToast('No se encontró información válida en Excel', 'error');
                return;
            }

            alumnos = alumnos.concat(nuevosAlumnos);
            guardarDatos();
            renderAlumnos();
            updateDashboard();
            showToast(`${nuevosAlumnos.length} alumnos importados desde Excel`, 'success');
        } catch (err) {
            console.error('Error importarAlumnosDesdeExcel:', err);
            showToast('Error al leer el Excel. Revisa formato y columnas.', 'error');
        }
    };

    reader.onerror = function (err) {
        console.error('FileReader error:', err);
        showToast('No se pudo leer el archivo Excel.', 'error');
    };

    reader.readAsArrayBuffer(file);
}

function parsearAlumnosDesdeTexto(texto) {
    const alumnos = [];
    const lineas = texto.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    for (const linea of lineas) {
        // Ignorar lineas que parecen encabezados o son muy cortas
        if (linea.length < 5) continue;
        if (/^(nombre|alumno|lista|matricula|carrera|#|no\.?|num|id|curp|rfc)$/i.test(linea)) continue;
        
        let numeroLista = '';
        let nombre = '';
        let matricula = '';
        let carrera = '';
        
        // Formato 1: "1. Juan Perez Garcia A001 INGENIERIA" o "1 Juan Perez A001 INGENIERIA"
        const match1 = linea.match(/^(\d+)\.?\s+(.+?)\s+([A-Za-z0-9\-]{2,20})\s+(.+)$/);
        if (match1) {
            numeroLista = match1[1];
            const resto = match1[2].trim();
            const posibleMatricula = match1[3].trim();
            const posibleCarrera = match1[4].trim();
            if (/\d/.test(posibleMatricula) || /^[A-Z]\d+$/i.test(posibleMatricula)) {
                nombre = resto;
                matricula = posibleMatricula;
                carrera = posibleCarrera;
            }
        }
        
        // Formato 2: "A001 Juan Perez Garcia INGENIERIA" (matricula primero)
        if (!nombre) {
            const match2 = linea.match(/^([A-Za-z0-9\-]{2,20})\s+(.+?)\s+(.+)$/);
            if (match2) {
                const posibleMatricula = match2[1];
                const posibleNombre = match2[2].trim();
                const posibleCarrera = match2[3].trim();
                if (/\d/.test(posibleMatricula) && posibleNombre.length > 3) {
                    matricula = posibleMatricula;
                    nombre = posibleNombre;
                    carrera = posibleCarrera;
                    numeroLista = String(alumnos.length + 1);
                }
            }
        }
        
        // Formato 3: "Juan Perez Garcia A001 INGENIERIA" (nombre primero, matricula y carrera al final)
        if (!nombre) {
            const match3 = linea.match(/^([A-Za-z\s]{3,60})\s+([A-Za-z0-9\-]{2,20})\s+(.+)$/);
            if (match3) {
                const posibleNombre = match3[1].trim();
                const posibleMatricula = match3[2].trim();
                const posibleCarrera = match3[3].trim();
                if (/\d/.test(posibleMatricula) && posibleNombre.length > 3) {
                    nombre = posibleNombre;
                    matricula = posibleMatricula;
                    carrera = posibleCarrera;
                    numeroLista = String(alumnos.length + 1);
                }
            }
        }
        
        // Formato 4: Separado por tabs o multiples espacios (tablas)
        if (!nombre) {
            const partes = linea.split(/\t+|\s{2,}/).map(p => p.trim()).filter(p => p.length > 0);
            if (partes.length >= 3) {
                const matriculaIndex = partes.findIndex(p => /^[A-Za-z0-9\-]{2,15}$/.test(p) && /\d/.test(p));
                if (matriculaIndex !== -1) {
                    matricula = partes[matriculaIndex];
                    const restoPartes = partes.filter((_, i) => i !== matriculaIndex);
                    if (/^\d+$/.test(restoPartes[0])) {
                        numeroLista = restoPartes[0];
                        nombre = restoPartes.slice(1, -1).join(' ').trim();
                        carrera = restoPartes[restoPartes.length - 1].trim();
                    } else {
                        numeroLista = String(alumnos.length + 1);
                        nombre = restoPartes.slice(0, -1).join(' ').trim();
                        carrera = restoPartes[restoPartes.length - 1].trim();
                    }
                }
            }
        }
        
        // Formato 5: "1 - Juan Perez - A001 - INGENIERIA" o "1 | Juan Perez | A001 | INGENIERIA"
        if (!nombre) {
            const match5 = linea.match(/^(\d+)\s*[-|\/]\s*(.+?)\s*[-|\/]\s*([A-Za-z0-9\-]{2,20})\s*[-|\/]\s*(.+)$/);
            if (match5) {
                numeroLista = match5[1];
                nombre = match5[2].trim();
                matricula = match5[3].trim();
                carrera = match5[4].trim();
            }
        }
        
        // Si no hay carrera, intentar extraer de nombre (ej: "Juan Perez (INGENIERIA)")
        if (!carrera && nombre) {
            const matchCarrera = nombre.match(/^(.+?)\s*\((.+?)\)$/);
            if (matchCarrera) {
                nombre = matchCarrera[1].trim();
                carrera = matchCarrera[2].trim();
            }
        }
        
        // Validar y agregar
        if (nombre && matricula && nombre.length > 2) {
            nombre = nombre.replace(/\s+/g, ' ').trim();
            if (!numeroLista) numeroLista = String(alumnos.length + 1);
            alumnos.push({ numeroLista, nombre, matricula, carrera: carrera || 'Sin especificar' });
        }
    }
    
    return alumnos;
}

async function importarAlumnosDesdePDF(file) {
    if (!file) {
        showToast('No se seleccionó archivo PDF', 'error');
        return;
    }

    // Validar que sea un archivo PDF
    if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
        showToast('Solo se permiten archivos PDF', 'error');
        return;
    }

    // Validar tamaño del archivo (máximo 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
        showToast('El archivo PDF es demasiado grande (máximo 10MB)', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = async function (e) {
        try {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(e.target.result) }).promise;
            const textPieces = [];

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();
                const pageText = content.items.map(item => item.str).join(' ');
                textPieces.push(pageText);
            }

            const fullText = textPieces.join('\n');
            console.log('Texto extraído del PDF:', fullText); // Para debug
            const parsedAlumnos = parsearAlumnosDesdeTexto(fullText);
            
            if (!parsedAlumnos.length) {
                showToast('No se pudo parsear el PDF. Asegúrate de que el formato incluya nombre, matricula, y número de lista.', 'error');
                return;
            }

            const nuevosAlumnos = parsedAlumnos.map(alumno => ({
                id: alumnoIdCounter++,
                numeroLista: alumno.numeroLista,
                nombre: alumno.nombre,
                matricula: alumno.matricula,
                carrera: alumno.carrera || 'Sin especificar',
                materiasInscritas: [],
                promedioGeneral: 0,
                oportunidad: 'Tercera'
            }));

            alumnos = alumnos.concat(nuevosAlumnos);
            guardarDatos();
            renderAlumnos();
            updateDashboard();
            showToast(`${nuevosAlumnos.length} alumnos importados desde PDF`, 'success');
        } catch (err) {
            console.error(err);
            showToast('Error al leer el PDF', 'error');
        }
    };

    reader.readAsArrayBuffer(file);
}

function descargarArchivo(contenido, nombre, tipo) {
    const enlace = document.createElement('a');
    enlace.href = contenido;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
}

function crearDocumentoPDF() {
    const ctor = window?.jspdf?.jsPDF || window?.jsPDF;
    if (!ctor) {
        showToast('jsPDF no está disponible. Revisa la carga de la librería.', 'error');
        throw new Error('jsPDF not available');
    }
    return new ctor();
}

function construirTablaHTML(datos, columnas) {
    let html = '<table><thead><tr>';
    columnas.forEach(col => { html += `<th>${col.titulo}</th>`; });
    html += '</tr></thead><tbody>';
    datos.forEach(fila => {
        html += '<tr>';
        columnas.forEach(col => { html += `<td>${fila[col.clave] ?? ''}</td>`; });
        html += '</tr>';
    });
    html += '</tbody></table>';
    return html;
}

function exportarExcelGeneral() {
    const datos = calificaciones.map(c => {
        const alumno = alumnos.find(a => a.id === c.alumnoId) || {};
        const materia = materias.find(m => m.id === c.materiaId) || {};
        return {
            ID: c.id,
            Alumno: alumno.nombre || '',
            Matricula: alumno.matricula || '',
            Materia: materia.nombre || '',
            Tareas: c.tareas,
            PrimerExamen: c.primerExamen,
            SegundoExamen: c.segundoExamen,
            Promedio: c.promedio,
            Oportunidad: c.oportunidad
        };
    });
    const worksheet = XLSX.utils.json_to_sheet(datos);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Calificaciones');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    descargarArchivo(URL.createObjectURL(blob), 'reporte_general.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

function exportarWordGeneral() {
    const datos = calificaciones.map(c => {
        const alumno = alumnos.find(a => a.id === c.alumnoId) || {};
        const materia = materias.find(m => m.id === c.materiaId) || {};
        return {
            ID: c.id,
            Alumno: alumno.nombre || '',
            Matricula: alumno.matricula || '',
            Materia: materia.nombre || '',
            Tareas: c.tareas,
            PrimerExamen: c.primerExamen,
            SegundoExamen: c.segundoExamen,
            Promedio: c.promedio,
            Oportunidad: c.oportunidad
        };
    });
    const html = `<html><head><meta charset="UTF-8"></head><body><h1>Reporte General</h1>${construirTablaHTML(datos, [
        { titulo: 'ID', clave: 'ID' },
        { titulo: 'Alumno', clave: 'Alumno' },
        { titulo: 'Matricula', clave: 'Matricula' },
        { titulo: 'Materia', clave: 'Materia' },
        { titulo: 'Tareas', clave: 'Tareas' },
        { titulo: 'Primer Examen', clave: 'PrimerExamen' },
        { titulo: 'Segundo Examen', clave: 'SegundoExamen' },
        { titulo: 'Promedio', clave: 'Promedio' },
        { titulo: 'Oportunidad', clave: 'Oportunidad' }
    ])}</body></html>`;
    descargarArchivo('data:application/msword;charset=utf-8,' + encodeURIComponent(html), 'reporte_general.doc', 'application/msword');
}

function exportarReporteIndividual(tipo) {
    const alumnoId = parseInt(document.getElementById('alumno-reporte').value, 10);
    if (!alumnoId) {
        showToast('Selecciona un alumno para generar el reporte', 'error');
        return;
    }
    const alumno = alumnos.find(a => a.id === alumnoId);
    const datos = calificaciones.filter(c => c.alumnoId === alumnoId).map(c => {
        const materia = materias.find(m => m.id === c.materiaId) || {};
        return {
            Materia: materia.nombre || '',
            Tareas: c.tareas,
            PrimerExamen: c.primerExamen,
            SegundoExamen: c.segundoExamen,
            Promedio: c.promedio,
            Oportunidad: c.oportunidad
        };
    });
    if (!datos.length) {
        showToast('No hay calificaciones para este alumno', 'error');
        return;
    }

    if (tipo === 'excel') {
        const worksheet = XLSX.utils.json_to_sheet(datos);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Alumno');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        descargarArchivo(URL.createObjectURL(blob), `${alumno.nombre || 'reporte'}_individual.xlsx`);
        return;
    }

    const html = `<html><head><meta charset="UTF-8"></head><body><h1>Reporte Individual - ${alumno.nombre}</h1>${construirTablaHTML(datos, [
        { titulo: 'Materia', clave: 'Materia' },
        { titulo: 'Tareas', clave: 'Tareas' },
        { titulo: 'Primer Examen', clave: 'PrimerExamen' },
        { titulo: 'Segundo Examen', clave: 'SegundoExamen' },
        { titulo: 'Promedio', clave: 'Promedio' },
        { titulo: 'Oportunidad', clave: 'Oportunidad' }
    ])}</body></html>`;
    const mime = tipo === 'word' ? 'application/msword' : 'application/pdf';
    if (tipo === 'word') {
        descargarArchivo('data:' + mime + ';charset=utf-8,' + encodeURIComponent(html), `${alumno.nombre || 'reporte'}_individual.doc`);
    } else {
        const doc = crearDocumentoPDF();
        doc.text(`Reporte Individual - ${alumno.nombre}`, 14, 20);
        datos.forEach((fila, index) => {
            const y = 30 + index * 10;
            doc.text(`${fila.Materia}: Promedio ${fila.Promedio}, Oportunidad ${fila.Oportunidad}`, 14, y);
        });
        doc.save(`${alumno.nombre || 'reporte'}_individual.pdf`);
    }
}

function exportarExcelIndividual() { exportarReporteIndividual('excel'); }
function exportarWordIndividual() { exportarReporteIndividual('word'); }
function exportarPDFIndividual() { exportarReporteIndividual('pdf'); }

function exportarReporteMateria(tipo) {
    const materiaId = parseInt(document.getElementById('materia-reporte').value, 10);
    if (!materiaId) {
        showToast('Selecciona una materia para generar el reporte', 'error');
        return;
    }
    const materia = materias.find(m => m.id === materiaId);
    const datos = calificaciones.filter(c => c.materiaId === materiaId).map(c => {
        const alumno = alumnos.find(a => a.id === c.alumnoId) || {};
        return {
            Alumno: alumno.nombre || '',
            Matricula: alumno.matricula || '',
            Tareas: c.tareas,
            PrimerExamen: c.primerExamen,
            SegundoExamen: c.segundoExamen,
            Promedio: c.promedio,
            Oportunidad: c.oportunidad
        };
    });
    if (!datos.length) {
        showToast('No hay calificaciones para esta materia', 'error');
        return;
    }

    if (tipo === 'excel') {
        const worksheet = XLSX.utils.json_to_sheet(datos);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Materia');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        descargarArchivo(URL.createObjectURL(blob), `${materia.nombre || 'reporte'}_materia.xlsx`);
        return;
    }

    const html = `<html><head><meta charset="UTF-8"></head><body><h1>Reporte de Materia - ${materia.nombre}</h1>${construirTablaHTML(datos, [
        { titulo: 'Alumno', clave: 'Alumno' },
        { titulo: 'Matricula', clave: 'Matricula' },
        { titulo: 'Tareas', clave: 'Tareas' },
        { titulo: 'Primer Examen', clave: 'PrimerExamen' },
        { titulo: 'Segundo Examen', clave: 'SegundoExamen' },
        { titulo: 'Promedio', clave: 'Promedio' },
        { titulo: 'Oportunidad', clave: 'Oportunidad' }
    ])}</body></html>`;
    if (tipo === 'word') {
        descargarArchivo('data:application/msword;charset=utf-8,' + encodeURIComponent(html), `${materia.nombre || 'reporte'}_materia.doc`);
    } else {
        const doc = crearDocumentoPDF();
        doc.text(`Reporte Materia - ${materia.nombre}`, 14, 20);
        datos.forEach((fila, index) => {
            const y = 30 + index * 10;
            doc.text(`${fila.Alumno}: Promedio ${fila.Promedio}, Oportunidad ${fila.Oportunidad}`, 14, y);
        });
        doc.save(`${materia.nombre || 'reporte'}_materia.pdf`);
    }
}

function exportarExcelMateria() { exportarReporteMateria('excel'); }
function exportarWordMateria() { exportarReporteMateria('word'); }
function exportarPDFMateria() { exportarReporteMateria('pdf'); }

function descargarMinutaMateria(materiaId) {
    const materia = materias.find(m => m.id === materiaId);
    if (!materia) {
        showToast('Materia no encontrada', 'error');
        return;
    }
    const califsMateria = calificaciones.filter(c => c.materiaId === materiaId);
    if (califsMateria.length === 0) {
        showToast('No hay calificaciones para esta materia', 'error');
        return;
    }

    // Fecha de descarga
    const fechaDescarga = new Date().toLocaleString('es-MX', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });

    // Helper para obtener alumno
    const getAlumno = (calif) => alumnos.find(a => a.id === calif.alumnoId) || {};

    // Datos base para tabla
    const datos = califsMateria.map(c => {
        const alumno = getAlumno(c);
        return {
            Alumno: alumno.nombre || 'Desconocido',
            Matricula: alumno.matricula || '-',
            Tareas: c.tareas ?? 0,
            PrimerExamen: c.primerExamen ?? 0,
            SegundoExamen: c.segundoExamen ?? 0,
            Promedio: c.promedio ?? 0,
            Oportunidad: c.oportunidad || '-'
        };
    });

    // Estadísticas
    const mayorPromedio = Math.max(...datos.map(d => d.Promedio));
    const menorPromedio = Math.min(...datos.map(d => d.Promedio));
    const mejoresPromedio = datos.filter(d => d.Promedio === mayorPromedio).map(d => d.Alumno);
    const peoresPromedio = datos.filter(d => d.Promedio === menorPromedio).map(d => d.Alumno);

    const mayorTareas = Math.max(...datos.map(d => d.Tareas));
    const mejoresTareas = datos.filter(d => d.Tareas === mayorTareas).map(d => d.Alumno);

    // Promedio de exámenes
    const datosConPromExam = califsMateria.map(c => {
        const alumno = getAlumno(c);
        const promExam = ((c.primerExamen || 0) + (c.segundoExamen || 0)) / 2;
        return { Alumno: alumno.nombre || 'Desconocido', promExam };
    });
    const mayorExam = Math.max(...datosConPromExam.map(d => d.promExam));
    const mejoresExam = datosConPromExam.filter(d => d.promExam === mayorExam).map(d => d.Alumno);

    // PIA desde criterios (si existe)
    const datosPIA = [];
    califsMateria.forEach(c => {
        const alumno = getAlumno(c);
        let piaVal = null;
        if (c.criterios && Array.isArray(c.criterios)) {
            const piaCriterio = c.criterios.find(cr =>
                /pia|proyecto\s*integrador|producto\s*integrador/i.test(cr.nombre || '')
            );
            if (piaCriterio) piaVal = piaCriterio.valor;
        }
        if (piaVal !== null) datosPIA.push({ Alumno: alumno.nombre, piaVal });
    });
    let mejoresPIAHTML = '';
    if (datosPIA.length > 0) {
        const mayorPIA = Math.max(...datosPIA.map(d => d.piaVal));
        const mejoresPIA = datosPIA.filter(d => d.piaVal === mayorPIA).map(d => d.Alumno);
        mejoresPIAHTML = mejoresPIA.join(', ') + ' — Calificación PIA: ' + mayorPIA;
    } else {
        mejoresPIAHTML = 'No se registró criterio PIA (Producto Integrador de Aprendizaje) en esta materia.';
    }

    // Construir HTML de la minuta
    const tablaHTML = construirTablaHTML(datos, [
        { titulo: 'Alumno', clave: 'Alumno' },
        { titulo: 'Matricula', clave: 'Matricula' },
        { titulo: 'Tareas', clave: 'Tareas' },
        { titulo: '1er Examen', clave: 'PrimerExamen' },
        { titulo: '2do Examen', clave: 'SegundoExamen' },
        { titulo: 'Promedio', clave: 'Promedio' },
        { titulo: 'Oportunidad', clave: 'Oportunidad' }
    ]);

    const html = `
    <h2>Resumen de la Materia</h2>
    <p><strong>Materia:</strong> ${materia.nombre}</p>
    <p><strong>Total de alumnos evaluados:</strong> ${datos.length}</p>

    <h2>Promedio General — Mayor y Menor</h2>
    <p><strong>Alumnos con MAYOR promedio (${mayorPromedio}):</strong> ${mejoresPromedio.join(', ')}</p>
    <p><strong>Alumnos con MENOR promedio (${menorPromedio}):</strong> ${peoresPromedio.join(', ')}</p>

    <h2>Mejor Entrega de Actividades (Tareas)</h2>
    <p>${mejoresTareas.join(', ')} — Calificación en tareas: ${mayorTareas}</p>

    <h2>Mejor Rendimiento en Exámenes</h2>
    <p>${mejoresExam.join(', ')} — Promedio de exámenes: ${mayorExam.toFixed(2)}</p>

    <h2>Producto Integrador de Aprendizaje (PIA)</h2>
    <p>${mejoresPIAHTML}</p>

    <h2>Detalle de Calificaciones</h2>
    ${tablaHTML}

    <p class="fecha"><strong>Fecha de descarga de la minuta:</strong> ${fechaDescarga}</p>
    `;

    const fullHTML = `<html><head><meta charset="UTF-8"><title>Minuta de ${materia.nombre}</title>
        <style>
            body { font-family: 'Calibri', 'Arial', sans-serif; color: #333; margin: 40px; }
            h1 { color: #184E68; border-bottom: 2px solid #57CA85; padding-bottom: 10px; }
            h2 { color: #2d6a8f; margin-top: 30px; font-size: 1.1rem; }
            p { margin: 8px 0; }
            .fecha { background: #f5f7fa; padding: 10px; border-radius: 8px; margin-top: 20px; font-size: 0.9rem; color: #718096; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: linear-gradient(135deg, #184E68 0%, #57CA85 100%); color: white; padding: 10px; text-align: left; }
            td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
            tr:nth-child(even) { background: #f8fafc; }
            .destacado { font-weight: 600; color: #184E68; }
        </style>
    </head><body>
        <h1>Minuta de ${materia.nombre} — Control Escolar</h1>
        ${html}
    </body></html>`;

    descargarArchivo('data:application/msword;charset=utf-8,' + encodeURIComponent(fullHTML), `minuta_${materia.nombre}.doc`);
    showToast('Minuta descargada correctamente', 'success');
}

function exportarPDFGeneral() {
    const doc = crearDocumentoPDF();

    doc.setFontSize(16);
    doc.text('Reporte General (Tabla)', 14, 18);
    doc.setFontSize(10);
    doc.text('Ordenado por Promedio Final (mayor a menor)', 14, 26);

    // Promedio final por alumno (promedio de todas sus calificaciones del semestre)
    const promedioPorAlumno = new Map(); // alumnoId -> {sum, count}
    calificaciones.forEach(c => {
        const alumnoId = c.alumnoId;
        const prom = Number(c.promedio) || 0;
        const current = promedioPorAlumno.get(alumnoId) || { sum: 0, count: 0 };
        current.sum += prom;
        current.count += 1;
        promedioPorAlumno.set(alumnoId, current);
    });

    // Iniciales de la carrera (también soporta siglas como "ITS")
    const obtenerInicialesCarrera = (carrera) => {
        const s = (carrera ?? '').toString().trim();
        if (!s) return '';

        // Si ya viene como siglas (ej. ITS, ING, LAE, etc.) -> regresa tal cual en MAYÚSCULAS
        const siglasMatch = s.match(/^[A-ZÁÉÍÓÚÜÑ]{2,6}$/i);
        if (siglasMatch && !/\s/.test(s)) return s.toUpperCase();

        // Si viene como texto (ej. "Ingeniería en Sistemas") -> iniciales por palabra
        return s
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 4) // limita a 4 palabras por si es muy larga
            .map(w => w[0]?.toUpperCase() || '')
            .join('');
    };

    // Armar filas
    const filas = alumnos.map(al => {
        const stats = promedioPorAlumno.get(al.id);
        const promedioFinal = stats && stats.count ? stats.sum / stats.count : 0;

        // Si carrera está vacía/Sin especificar, intentamos sacar ITS desde el nombre
        const carreraDisplay = (al.carrera && al.carrera !== 'Sin especificar')
            ? al.carrera
            : (extraerITSDesdeNombre(al.nombre) || 'Sin especificar');

        return {
            matricula: al.matricula ?? '',
            grupo: al.numeroLista ?? '',
            inicialesCarrera: obtenerInicialesCarrera(carreraDisplay),
            nombreCompleto: limpiarNombreParaTabla(al.nombre, carreraDisplay),
            promedioFinal: Math.round(promedioFinal * 100) / 100
        };
    });

    // Ordenar de mayor a menor por promedio final
    filas.sort((a, b) => (b.promedioFinal ?? 0) - (a.promedioFinal ?? 0));

    const columns = [
        { header: 'Matrícula', dataKey: 'matricula' },
        { header: 'Grupo', dataKey: 'grupo' },
        { header: 'Iniciales Carrera', dataKey: 'inicialesCarrera' },
        { header: 'Nombre Completo', dataKey: 'nombreCompleto' },
        { header: 'Promedio Final', dataKey: 'promedioFinal' }
    ];

    // Si existe autoTable (jspdf-autotable), úsalo
    if (typeof doc.autoTable === 'function') {
        doc.autoTable({
            startY: 34,
            head: [columns.map(c => c.header)],
            body: filas.map(f => [
                String(f.matricula ?? ''),
                String(f.grupo ?? ''),
                String(f.inicialesCarrera ?? ''),
                String(f.nombreCompleto ?? ''),
                (Number(f.promedioFinal ?? 0) || 0).toFixed(2)
            ]),
            styles: {
                fontSize: 9,
                cellPadding: 3
            },
            headStyles: {
                fillColor: [24, 78, 104],
                textColor: 255
            },
            alternateRowStyles: {
                fillColor: [245, 247, 250]
            }
        });
    } else {
        // Fallback: tabla “manual” si autoTable no carga
        let y = 34;
        const lineHeight = 7;

        doc.setFontSize(9);
        doc.text('Matrícula | Grupo | Iniciales | Nombre Completo | Promedio', 14, y);
        y += lineHeight;

        filas.forEach(f => {
            const row = `${f.matricula} | ${f.grupo} | ${f.inicialesCarrera} | ${f.nombreCompleto} | ${Number(f.promedioFinal ?? 0).toFixed(2)}`;
            if (y >= 275) { doc.addPage(); y = 18; }
            doc.text(row, 14, y);
            y += lineHeight;
        });
    }

    doc.save('reporte_general.pdf');
}

// ========================================
// MATERIAS
// ========================================
function agregarCriterioMateria(nombre = '', porcentaje = '') {
    const container = document.getElementById('criterios-container');
    const id = Date.now();
    const div = document.createElement('div');
    div.className = 'criterio-row';
    div.dataset.id = id;
    div.innerHTML = `
        <input type="text" placeholder="Nombre del criterio" value="${nombre}" required>
        <input type="number" placeholder="%" min="0" max="100" value="${porcentaje}" required onchange="actualizarTotalPonderacion()">
        <button type="button" class="btn-remove" onclick="quitarCriterioMateria(${id})" title="Quitar criterio">&times;</button>
    `;
    container.appendChild(div);
    actualizarTotalPonderacion();
}

function quitarCriterioMateria(id) {
    const row = document.querySelector(`.criterio-row[data-id="${id}"]`);
    if (row) {
        row.remove();
        actualizarTotalPonderacion();
    }
}

function actualizarTotalPonderacion() {
    const rows = document.querySelectorAll('#criterios-container .criterio-row');
    let total = 0;
    rows.forEach(row => {
        const input = row.querySelector('input[type="number"]');
        total += parseInt(input.value) || 0;
    });
    
    const totalEl = document.getElementById('ponderacion-total-valor');
    const avisoEl = document.getElementById('ponderacion-aviso');
    
    totalEl.textContent = total + '%';
    
    if (total === 100) {
        totalEl.className = 'ponderacion-valor valido';
        avisoEl.textContent = '✓ La suma es correcta (100%)';
        avisoEl.className = 'ponderacion-aviso';
    } else {
        totalEl.className = 'ponderacion-valor invalido';
        avisoEl.textContent = `La suma actual es ${total}%. Debe ser exactamente 100%`;
        avisoEl.className = 'ponderacion-aviso error';
    }
    
    return total;
}

function guardarMateria(event) {
    try {
        event.preventDefault();
        
        const id = document.getElementById('materia-id').value;
        const nombre = document.getElementById('materia-nombre').value.trim();
        
        if (!nombre) {
            showToast('Ingrese el nombre de la materia', 'error');
            return;
        }
        
        // Obtener criterios dinámicos
        const criteriosRows = document.querySelectorAll('#criterios-container .criterio-row');
        const criterios = [];
        let total = 0;
        
        criteriosRows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            const nombreCriterio = inputs[0].value.trim();
            const porcentaje = parseInt(inputs[1].value) || 0;
            
            if (nombreCriterio && porcentaje > 0) {
                criterios.push({ nombre: nombreCriterio, porcentaje: porcentaje });
                total += porcentaje;
            }
        });
        
        if (criterios.length === 0) {
            showToast('Agregue al menos un criterio de evaluacion', 'error');
            return;
        }
        
        if (total !== 100) {
            showToast('Los porcentajes deben sumar 100%. Actual: ' + total + '%', 'error');
            return;
        }
        
        // Para compatibilidad con el código existente, mantenemos los campos antiguos
        const porcentajeTareas = criterios.find(c => c.nombre.toLowerCase().includes('tarea'))?.porcentaje || criterios[0]?.porcentaje || 30;
        const porcentajePrimerExamen = criterios.find(c => c.nombre.toLowerCase().includes('primer') || c.nombre.toLowerCase().includes('1er'))?.porcentaje || criterios[1]?.porcentaje || 35;
        const porcentajeSegundoExamen = criterios.find(c => c.nombre.toLowerCase().includes('segundo') || c.nombre.toLowerCase().includes('2do'))?.porcentaje || criterios[2]?.porcentaje || 35;
        
        if (id) {
            // Editar materia existente
            const index = materias.findIndex(m => m.id === parseInt(id));
            if (index !== -1) {
                materias[index].nombre = nombre;
                materias[index].criterios = criterios;
                materias[index].porcentaje_tareas = porcentajeTareas;
                materias[index].porcentaje_primer_examen = porcentajePrimerExamen;
                materias[index].porcentaje_segundo_examen = porcentajeSegundoExamen;
            }
            showToast('Materia actualizada correctamente', 'success');
        } else {
            // Nueva materia
            const nuevaMateria = {
                id: materiaIdCounter++,
                nombre: nombre,
                criterios: criterios,
                porcentaje_tareas: porcentajeTareas,
                porcentaje_primer_examen: porcentajePrimerExamen,
                porcentaje_segundo_examen: porcentajeSegundoExamen
            };
            materias.push(nuevaMateria);
            showToast('Materia agregada correctamente', 'success');
        }
        
        guardarDatos(); // Guardar en LocalStorage
        closeModal('modal-materia');
        renderMaterias();
        updateDashboard();
    } catch (error) {
        console.error('Error en guardarMateria:', error);
        showToast('Error al guardar materia: ' + error.message, 'error');
    }
}

function editMateria(id) {
    const materia = materias.find(m => m.id === id);
    if (materia) {
        document.getElementById('materia-id').value = materia.id;
        document.getElementById('materia-nombre').value = materia.nombre;
        
        // Limpiar y cargar criterios dinámicos
        const container = document.getElementById('criterios-container');
        container.innerHTML = '';
        
        if (materia.criterios && materia.criterios.length > 0) {
            materia.criterios.forEach(c => agregarCriterioMateria(c.nombre, c.porcentaje));
        } else {
            // Criterios por defecto para compatibilidad
            agregarCriterioMateria('Tareas', materia.porcentaje_tareas || 30);
            agregarCriterioMateria('1er Examen', materia.porcentaje_primer_examen || 35);
            agregarCriterioMateria('2do Examen', materia.porcentaje_segundo_examen || 35);
        }
        
        actualizarTotalPonderacion();
        document.getElementById('modal-materia-titulo').textContent = 'Editar Materia';
        openModal('modal-materia');
    }
}

function deleteMateria(id) {
    if (confirm('¿Esta seguro de eliminar esta materia? Se eliminaran las calificaciones asociadas.')) {
        materias = materias.filter(m => m.id !== id);
        calificaciones = calificaciones.filter(c => c.materiaId !== id);
        
        showToast('Materia eliminada', 'success');
        guardarDatos(); // Guardar en LocalStorage
        renderMaterias();
        updateDashboard();
    }
}

function renderMaterias() {
    const tbody = document.getElementById('tabla-materias');
    
    if (materias.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-table">No hay materias registradas</td></tr>';
        return;
    }
    
    tbody.innerHTML = materias.map(materia => {
        // Mostrar criterios dinámicos o los valores antiguos
        let criteriosHTML = '';
        if (materia.criterios && materia.criterios.length > 0) {
            criteriosHTML = materia.criterios.map(c => {
                let porcentaje = c.porcentaje;
                if (porcentaje === 0 || porcentaje === null || porcentaje === undefined) {
                    if (c.nombre.toLowerCase().includes('tarea')) porcentaje = 40;
                    else if (c.nombre.toLowerCase().includes('1er') || c.nombre.toLowerCase().includes('primer')) porcentaje = 30;
                    else if (c.nombre.toLowerCase().includes('2do') || c.nombre.toLowerCase().includes('segundo')) porcentaje = 30;
                    else porcentaje = 30;
                }
                return `<span class="criterio-badge">${c.nombre}: ${porcentaje}%</span>`;
            }).join('');
        } else {
            criteriosHTML = `
                <span class="criterio-badge">Tareas: ${materia.porcentaje_tareas || 40}%</span>
                <span class="criterio-badge">1er Examen: ${materia.porcentaje_primer_examen || 30}%</span>
                <span class="criterio-badge">2do Examen: ${materia.porcentaje_segundo_examen || 30}%</span>
            `;
        }
        
        return `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${materia.id}" data-type="materias" onchange="toggleRowSelection(this)"></td>
                <td>${materia.nombre}</td>
                <td class="criterios-list">${criteriosHTML}</td>
            </tr>
        `;
    }).join('');
}

// ========================================
// CALIFICACIONES
// ========================================
function openCalificacionModal() {
    updateCalificacionSelects();
    openModal('modal-calificacion');
}

function updateCalificacionSelects() {
    // Actualizar select de alumnos
    const alumnoSelect = document.getElementById('calif-alumno');
    if (alumnoSelect) {
        alumnoSelect.innerHTML = '<option value="">Seleccione un alumno</option>' +
            alumnos.map(a => `<option value="${a.id}">${a.nombre}</option>`).join('');
    }
    
    // Actualizar select de materias
    const materiaSelect = document.getElementById('calif-materia');
    if (materiaSelect) {
        materiaSelect.innerHTML = '<option value="">Seleccione una materia</option>' +
            materias.map(m => `<option value="${m.id}">${m.nombre}</option>`).join('');
    }
    
    // Actualizar filtros
    const filterMateria = document.getElementById('filtro-materia');
    if (filterMateria) {
        filterMateria.innerHTML = '<option value="">Todas las materias</option>' +
            materias.map(m => `<option value="${m.id}">${m.nombre}</option>`).join('');
    }
    
    // Actualizar select de reportes
    const reporteAlumnoSelect = document.getElementById('alumno-reporte');
    if (reporteAlumnoSelect) {
        reporteAlumnoSelect.innerHTML = '<option value="">Seleccionar alumno...</option>' +
            alumnos.map(a => `<option value="${a.id}">${a.nombre}</option>`).join('');
    }
    
    const reporteMateriaSelect = document.getElementById('materia-reporte');
    if (reporteMateriaSelect) {
        reporteMateriaSelect.innerHTML = '<option value="">Seleccionar materia...</option>' +
            materias.map(m => `<option value="${m.id}">${m.nombre}</option>`).join('');
    }
}

function cargarCriteriosCalificacion() {
    const materiaId = parseInt(document.getElementById('calif-materia').value);
    const container = document.getElementById('calificaciones-inputs');
    
    if (!materiaId) {
        container.innerHTML = '<p class="info-text">Seleccione una materia para ver los criterios de evaluacion</p>';
        document.getElementById('resultado-preview').style.display = 'none';
        return;
    }
    
    const materia = materias.find(m => m.id === materiaId);
    if (!materia) return;
    
    // Obtener criterios (dinámicos o los antiguos)
    const criterios = materia.criterios || [
        { nombre: 'Tareas', porcentaje: materia.porcentaje_tareas || 30 },
        { nombre: '1er Examen', porcentaje: materia.porcentaje_primer_examen || 35 },
        { nombre: '2do Examen', porcentaje: materia.porcentaje_segundo_examen || 35 }
    ];
    
    container.innerHTML = `
        <div class="form-row criterios-calif-row">
            ${criterios.map((c, index) => `
                <div class="form-group">
                    <label for="calif-criterio-${index}">${c.nombre} <span class="ponderacion-info">(${c.porcentaje}%)</span></label>
                    <input type="number" 
                           id="calif-criterio-${index}" 
                           data-nombre="${c.nombre}"
                           data-porcentaje="${c.porcentaje}"
                           min="0" 
                           max="100" 
                           placeholder="0-100"
                           oninput="calcularPromedioDinamico()">
                </div>
            `).join('')}
        </div>
    `;
    
    document.getElementById('resultado-preview').style.display = 'flex';
    calcularPromedioDinamico();
}

function calcularPromedioDinamico() {
    const materiaId = parseInt(document.getElementById('calif-materia').value);
    const materia = materias.find(m => m.id === materiaId);
    
    if (!materia) return { promedio: 0, oportunidad: '-' };
    
    const inputs = document.querySelectorAll('#calificaciones-inputs input[type="number"]');
    let promedio = 0;
    
    inputs.forEach(input => {
        const valor = parseFloat(input.value) || 0;
        const porcentaje = parseFloat(input.dataset.porcentaje) || 0;
        promedio += (valor * porcentaje / 100);
    });
    
    promedio = Math.round(promedio * 100) / 100;
    
    // Actualizar preview
    const previewPromedio = document.getElementById('preview-promedio');
    const oportunidadEl = document.getElementById('preview-oportunidad');
    
    if (previewPromedio) previewPromedio.textContent = promedio.toFixed(2);
    
    let oportunidad = '';
    let clase = 'preview-badge';

    if (promedio >= 70) {
        oportunidad = 'Primera';
        clase = 'preview-badge primera';
    } else if (promedio >= 50) {
        oportunidad = 'Segunda';
        clase = 'preview-badge segunda';
    } else if (promedio > 0) {
        oportunidad = 'Tercera';
        clase = 'preview-badge tercera';
    } else {
        oportunidad = '-';
        clase = 'preview-badge';
    }

    if (oportunidadEl) {
        oportunidadEl.textContent = oportunidad;
        oportunidadEl.className = clase;
    }

    return { promedio, oportunidad };
}

// Mantener calculatePromedio para compatibilidad
function calculatePromedio() {
    return calcularPromedioDinamico();
}

// ========================================
// DASHBOARD
// ========================================
function updateDashboard() {
    const totalAlumnosEl = document.getElementById('total-alumnos');
    const totalMateriasEl = document.getElementById('total-materias');
    const totalAprobadosEl = document.getElementById('total-aprobados');
    const totalRiesgoEl = document.getElementById('total-riesgo');
    const chartContainer = document.getElementById('oportunidades-bars');

    if (totalAlumnosEl) totalAlumnosEl.textContent = alumnos.length;
    if (totalMateriasEl) totalMateriasEl.textContent = materias.length;

    const primera = calificaciones.filter(c => c.oportunidad === 'Primera').length;
    const segunda = calificaciones.filter(c => c.oportunidad === 'Segunda').length;
    const tercera = calificaciones.filter(c => c.oportunidad === 'Tercera').length;

    if (totalAprobadosEl) totalAprobadosEl.textContent = primera;
    if (totalRiesgoEl) totalRiesgoEl.textContent = tercera;

    if (chartContainer) {
        const total = calificaciones.length || 1;
        const pctPrimera = ((primera / total) * 100).toFixed(1);
        const pctSegunda = ((segunda / total) * 100).toFixed(1);
        const pctTercera = ((tercera / total) * 100).toFixed(1);
        chartContainer.innerHTML = `
            <div class="bar-item">
                <span class="bar-label">Primera Oportunidad</span>
                <div class="bar-track">
                    <div class="bar-fill bar-primera" style="width: ${pctPrimera}%">
                        <span class="bar-text">${primera} alumnos — ${pctPrimera}%</span>
                    </div>
                </div>
            </div>
            <div class="bar-item">
                <span class="bar-label">Segunda Oportunidad</span>
                <div class="bar-track">
                    <div class="bar-fill bar-segunda" style="width: ${pctSegunda}%">
                        <span class="bar-text">${segunda} alumnos — ${pctSegunda}%</span>
                    </div>
                </div>
            </div>
            <div class="bar-item">
                <span class="bar-label">Tercera Oportunidad</span>
                <div class="bar-track">
                    <div class="bar-fill bar-tercera" style="width: ${pctTercera}%">
                        <span class="bar-text">${tercera} alumnos — ${pctTercera}%</span>
                    </div>
                </div>
            </div>
        `;
    }

    // Renderizar promedios por materia
    const promediosContainer = document.getElementById('promedios-materia');
    if (promediosContainer) {
        const promediosPorMateria = {};
        calificaciones.forEach(c => {
            if (!promediosPorMateria[c.materiaId]) promediosPorMateria[c.materiaId] = [];
            promediosPorMateria[c.materiaId].push(c.promedio);
        });

        promediosContainer.innerHTML = Object.keys(promediosPorMateria).map(materiaId => {
            const materia = materias.find(m => m.id === parseInt(materiaId));
            const promedios = promediosPorMateria[materiaId];
            const promedioMateria = promedios.length ? (promedios.reduce((a, b) => a + b, 0) / promedios.length).toFixed(2) : '0.00';
            return `
                <div class="promedio-item">
                    <span class="materia-nombre">${materia ? materia.nombre : 'Materia Desconocida'}</span>
                    <span class="materia-promedio">${promedioMateria}</span>
                    <button class="btn btn-sm btn-secondary" onclick="descargarMinutaMateria(${materiaId})">Descargar Minuta</button>
                </div>
            `;
        }).join('');
    }
}

// ========================================
// SELECCION Y ELIMINACION DE FILAS
// ========================================

function toggleSelectAll(tipo) {
    let checkboxId, tableId;
    if (tipo === 'alumnos') {
        checkboxId = 'select-all-alumnos';
        tableId = 'tabla-alumnos';
    } else if (tipo === 'materias') {
        checkboxId = 'select-all-materias';
        tableId = 'tabla-materias';
    } else if (tipo === 'calificaciones') {
        checkboxId = 'select-all-calificaciones';
        tableId = 'tabla-calificaciones';
    }
    
    const selectAllCheckbox = document.getElementById(checkboxId);
    const checkboxes = document.querySelectorAll(`#${tableId} .row-checkbox`);
    
    checkboxes.forEach(cb => {
        cb.checked = selectAllCheckbox.checked;
        toggleRowSelection(cb);
    });
}

function toggleRowSelection(checkbox) {
    const row = checkbox.closest('tr');
    if (checkbox.checked) {
        row.classList.add('row-selected');
    } else {
        row.classList.remove('row-selected');
    }
    
    // Desmarcar "seleccionar todos" si alguno se desmarca
    const tipo = checkbox.dataset.type;
    const selectAllCheckbox = document.getElementById(`select-all-${tipo}`);
    if (selectAllCheckbox && !checkbox.checked) {
        selectAllCheckbox.checked = false;
    }
}

function eliminarAlumnosSeleccionados() {
    const checkboxes = document.querySelectorAll('#tabla-alumnos .row-checkbox:checked');
    if (checkboxes.length === 0) {
        showToast('No hay alumnos seleccionados', 'error');
        return;
    }
    
    if (!confirm(`¿Está seguro de eliminar ${checkboxes.length} alumno(s) seleccionado(s)?`)) {
        return;
    }
    
    const ids = Array.from(checkboxes).map(cb => parseInt(cb.dataset.id));
    alumnos = alumnos.filter(a => !ids.includes(a.id));
    calificaciones = calificaciones.filter(c => !ids.includes(c.alumnoId));
    
    guardarDatos();
    renderAlumnos();
    updateDashboard();
    showToast(`${checkboxes.length} alumno(s) eliminado(s)`, 'success');
}

function eliminarMateriasSeleccionadas() {
    const checkboxes = document.querySelectorAll('#tabla-materias .row-checkbox:checked');
    if (checkboxes.length === 0) {
        showToast('No hay materias seleccionadas', 'error');
        return;
    }
    
    if (!confirm(`¿Está seguro de eliminar ${checkboxes.length} materia(s) seleccionada(s)? Se eliminarán las calificaciones asociadas.`)) {
        return;
    }
    
    const ids = Array.from(checkboxes).map(cb => parseInt(cb.dataset.id));
    materias = materias.filter(m => !ids.includes(m.id));
    calificaciones = calificaciones.filter(c => !ids.includes(c.materiaId));
    
    guardarDatos();
    renderMaterias();
    updateDashboard();
    showToast(`${checkboxes.length} materia(s) eliminada(s)`, 'success');
}

function eliminarCalificacionesSeleccionadas() {
    const checkboxes = document.querySelectorAll('#tabla-calificaciones .row-checkbox:checked');
    if (checkboxes.length === 0) {
        showToast('No hay calificaciones seleccionadas', 'error');
        return;
    }
    
    if (!confirm(`¿Está seguro de eliminar ${checkboxes.length} calificación(es) seleccionada(s)?`)) {
        return;
    }
    
    const ids = Array.from(checkboxes).map(cb => parseInt(cb.dataset.id));
    calificaciones = calificaciones.filter(c => !ids.includes(c.id));
    
    guardarDatos();
    renderCalificaciones();
    renderAlumnos();
    updateDashboard();
    showToast(`${checkboxes.length} calificación(es) eliminada(s)`, 'success');
}
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.textContent = message;
    toast.style.cssText = 'position:fixed;bottom:20px;right:20px;padding:12px 20px;border-radius:8px;color:#fff;z-index:9999;transition:all 0.3s;opacity:0;transform:translateY(20px);';

    if (type === 'success') toast.style.background = '#10b981';
    else if (type === 'error') toast.style.background = '#ef4444';
    else toast.style.background = '#3b82f6';

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    }, 10);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Cambia esto según tu servidor
const API_BASE_URL = "http://localhost/api"; 
// O si lo tienes en producción:
// const API_BASE_URL = "https://tudominio.com/api";

// Función para llamadas a la API
async function llamarAPI(endpoint, metodo = 'GET', datos = null) {
    try {
        const opciones = {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        if (datos && (metodo === 'POST' || metodo === 'PUT')) {
            opciones.body = JSON.stringify(datos);
        }
        
        const respuesta = await fetch(`${API_BASE_URL}/${endpoint}`, opciones);
        const resultado = await respuesta.json();
        
        if (!respuesta.ok) {
            throw new Error(resultado.error || 'Error en la API');
        }
        
        return resultado;
    } catch (error) {
        console.error('Error API:', error);
        showToast(error.message, 'error');
        throw error;
    }
}

async function cargarDatos() {
    try {
        const [alumnosRes, materiasRes, calificacionesRes] = await Promise.all([
            llamarAPI('alumnos.php'),
            llamarAPI('materias.php'),
            llamarAPI('calificaciones.php')
        ]);
        
        alumnos = alumnosRes.data || [];
        materias = materiasRes.data || [];
        calificaciones = calificacionesRes.data || [];
        
        // Actualizar contadores
        alumnoIdCounter = Math.max(...alumnos.map(a => a.id), 0) + 1;
        materiaIdCounter = Math.max(...materias.map(m => m.id), 0) + 1;
        calificacionIdCounter = Math.max(...calificaciones.map(c => c.id), 0) + 1;
        
    } catch (error) {
        console.error('Error al cargar datos:', error);
        showToast('Error al cargar los datos de la base de datos', 'error');
    }
}
function initApp() {
    // Verificar login SOLO una vez
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        checkLogin();
        cargarDatos();
        initNavigation();
        loadInitialData();
        updateDashboard();

        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', login);
        }
    }
}

// Ejecutar una sola vez
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
async function leerPDF(file) {
    const reader = new FileReader();

    reader.onload = async function () {
        const typedarray = new Uint8Array(this.result);

        const pdf = await pdfjsLib.getDocument(typedarray).promise;
        let textoCompleto = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();

            const strings = content.items.map(item => item.str);
            textoCompleto += strings.join(' ') + '\n';
        }

        procesarTextoPDF(textoCompleto);
    };

    reader.readAsArrayBuffer(file);
}