<?php
include 'config.php';

$metodo = $_SERVER['REQUEST_METHOD'];

switch($metodo) {
    case 'GET':
        obtenerMaterias();
        break;
    case 'POST':
        crearMateria();
        break;
    case 'PUT':
        actualizarMateria();
        break;
    case 'DELETE':
        eliminarMateria();
        break;
    default:
        respuesta(['error' => 'Método no permitido'], 405);
}

function obtenerMaterias() {
    global $conexion;
    
    $sql = "SELECT id, nombre, criterios, porcentaje_tareas, porcentaje_primer_examen, porcentaje_segundo_examen FROM materias";
    $resultado = $conexion->query($sql);
    
    if (!$resultado) {
        respuesta(['error' => $conexion->error], 500);
    }
    
    $materias = [];
    while($fila = $resultado->fetch_assoc()) {
        $fila['criterios'] = json_decode($fila['criterios'] ?? '[]', true);
        $materias[] = $fila;
    }
    
    respuesta(['success' => true, 'data' => $materias]);
}

function crearMateria() {
    global $conexion;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!$data || !isset($data['nombre'])) {
        respuesta(['error' => 'Nombre de materia requerido'], 400);
    }
    
    $nombre = limpiar($data['nombre']);
    $criterios = json_encode($data['criterios'] ?? []);
    $porcentaje_tareas = floatval($data['porcentaje_tareas'] ?? 30);
    $porcentaje_primer_examen = floatval($data['porcentaje_primer_examen'] ?? 35);
    $porcentaje_segundo_examen = floatval($data['porcentaje_segundo_examen'] ?? 35);
    
    $sql = "INSERT INTO materias (nombre, criterios, porcentaje_tareas, porcentaje_primer_examen, porcentaje_segundo_examen)
            VALUES ('$nombre', '$criterios', $porcentaje_tareas, $porcentaje_primer_examen, $porcentaje_segundo_examen)";
    
    if ($conexion->query($sql)) {
        respuesta(['success' => true, 'id' => $conexion->insert_id]);
    } else {
        respuesta(['error' => $conexion->error], 500);
    }
}

function actualizarMateria() {
    global $conexion;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!$data || !isset($data['id'])) {
        respuesta(['error' => 'ID requerido'], 400);
    }
    
    $id = intval($data['id']);
    $nombre = limpiar($data['nombre'] ?? '');
    $criterios = json_encode($data['criterios'] ?? []);
    $porcentaje_tareas = floatval($data['porcentaje_tareas'] ?? 30);
    $porcentaje_primer_examen = floatval($data['porcentaje_primer_examen'] ?? 35);
    $porcentaje_segundo_examen = floatval($data['porcentaje_segundo_examen'] ?? 35);
    
    $sql = "UPDATE materias SET 
            nombre = '$nombre',
            criterios = '$criterios',
            porcentaje_tareas = $porcentaje_tareas,
            porcentaje_primer_examen = $porcentaje_primer_examen,
            porcentaje_segundo_examen = $porcentaje_segundo_examen
            WHERE id = $id";
    
    if ($conexion->query($sql)) {
        respuesta(['success' => true]);
    } else {
        respuesta(['error' => $conexion->error], 500);
    }
}

function eliminarMateria() {
    global $conexion;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!$data || !isset($data['id'])) {
        respuesta(['error' => 'ID requerido'], 400);
    }
    
    $id = intval($data['id']);
    
    // Eliminar calificaciones asociadas
    $conexion->query("DELETE FROM calificaciones WHERE materiaId = $id");
    
    // Eliminar materia
    $sql = "DELETE FROM materias WHERE id = $id";
    
    if ($conexion->query($sql)) {
        respuesta(['success' => true]);
    } else {
        respuesta(['error' => $conexion->error], 500);
    }
}
?>