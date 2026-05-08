// =============================================================================
// SOLUCIÓN DEFINITIVA PARA LA TABLA DE CALIFICACIONES
// Esta versión extrae los valores directamente de los criterios guardados
// para evitar que aparezcan en 0 aunque el nombre no coincida exactamente.
// =============================================================================

function renderCalificaciones() {
    const tbody = document.getElementById('tabla-calificaciones');
    if (!tbody) return;

    // Obtener filtros actuales
    const materiaId = parseInt(document.getElementById('filtro-materia')?.value) || 0;
    const oportunidad = document.getElementById('filtro-oportunidad')?.value || '';

    let filtered = [...calificaciones];

    // Aplicar filtros
    if (materiaId) {
        filtered = filtered.filter(c => c.materiaId === materiaId);
    }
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
        
        // --- LÓGICA DE EXTRACCIÓN ROBUSTA ---
        // Si existen criterios guardados, los usamos por posición (0=Tareas, 1=1er Ex, 2=2do Ex)
        // Si no existen, usamos los campos directos como respaldo.
        
        let valTareas = calificacion.tareas;
        let valEx1 = calificacion.primerExamen;
        let valEx2 = calificacion.segundoExamen;

        if (calificacion.criterios && calificacion.criterios.length > 0) {
            // Intentamos buscar por nombre primero (más seguro si el orden cambia)
            const cTarea = calificacion.criterios.find(c => 
                /tarea|actividad|trabajo|proyecto|practica/i.test(c.nombre));
            const cEx1 = calificacion.criterios.find(c => 
                /primer|1er|parcial 1|examen 1/i.test(c.nombre));
            const cEx2 = calificacion.criterios.find(c => 
                /segundo|2do|parcial 2|examen 2/i.test(c.nombre));

            // Si se encontró por nombre, usamos ese valor. 
            // Si NO se encontró por nombre, usamos la posición del array.
            valTareas = cTarea ? cTarea.valor : (calificacion.criterios[0]?.valor ?? valTareas);
            valEx1 = cEx1 ? cEx1.valor : (calificacion.criterios[1]?.valor ?? valEx1);
            valEx2 = cEx2 ? cEx2.valor : (calificacion.criterios[2]?.valor ?? valEx2);
        }

        return `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${calificacion.id}" data-type="calificaciones" onchange="toggleRowSelection(this)"></td>
                <td>${alumno.nombre}</td>
                <td>${materia.nombre}</td>
                <td>${valTareas}</td>
                <td>${valEx1}</td>
                <td>${valEx2}</td>
                <td><strong>${calificacion.promedio}</strong></td>
                <td><span class="badge-${calificacion.oportunidad.toLowerCase()}">${calificacion.oportunidad}</span></td>
            </tr>
        `;
    }).join('');
}

/function procesarTextoPDF(texto) {
    const lineas = texto.split('\n');
    let nuevosAlumnos = [];

    lineas.forEach(linea => {
        linea = linea.trim();

        if (!linea) return;

        // ❌ Ignorar encabezados
        if (
            linea.includes('SIASE') ||
            linea.includes('Lista de') ||
            linea.includes('Plan de Estudio') ||
            linea.includes('Materia') ||
            linea.includes('No.') ||
            linea.includes('javascript') ||
            linea.includes('http')
        ) return;

        const partes = linea.split(/\s+/);

        // ✅ Estructura válida: mínimo 5 partes
        if (partes.length < 5) return;

        const numeroLista = partes[0];

        // ✅ Debe empezar con número
        if (isNaN(numeroLista)) return;

        const matricula = partes[1];
        const carrera = partes[2];

        // ❌ Validar matrícula
        if (isNaN(matricula)) return;

        // ❌ Validar carrera (ej: IMF)
        if (!/^[A-Z]{2,5}$/.test(carrera)) return;

        // 👉 Nombre = todo entre carrera y último número
        const nombre = partes.slice(3, -1).join(' ');

        nuevosAlumnos.push({
            id: alumnoIdCounter++,
            numeroLista,
            nombre,
            matricula,
            carrera
        });
    });

    if (nuevosAlumnos.length === 0) {
        alert('❌ No se detectaron alumnos');
        return;
    }

    alumnos = alumnos.concat(nuevosAlumnos);

    guardarDatos();
    renderAlumnos();
    updateDashboard();

    alert(`✅ ${nuevosAlumnos.length} alumnos cargados correctamente`);
}