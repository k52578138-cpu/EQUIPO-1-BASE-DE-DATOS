<?php
include 'config.php';

$metodo = $_SERVER['REQUEST_METHOD'];

switch($metodo) {
    case 'GET':
        obtenerCalificaciones();
        break;
    case 'POST':
        crearCalificacion();
        break;
    case 'PUT':
        actualizarCalificacion();
        break;
    case 'DELETE':
        eliminarCalificacion();
        break;
    default:
        respuesta(['error' => 'Método no permitido'], 405);
}

function obtenerCalificaciones() {
    global $conexion;
    
    $sql = "SELECT * FROM calificaciones";
    $resultado = $conexion->query($sql);
    
    if (!$resultado) {
        respuesta(['error' => $conexion->error], 500);
    }
    
    $calificaciones = [];
    while($fila = $resultado->fetch_assoc()) {
        $fila['criterios'] = json_decode($fila['criterios'] ?? '[]', true);
        $calificaciones[] = $fila;
    }
    
    respuesta(['success' => true, 'data' => $calificaciones]);
}

function crearCalificacion() {
    global $conexion;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['alumnoId'], $data['materiaId'])) {
        respuesta(['error' => 'Datos incompletos'], 400);
    }
    
    $alumnoId = intval($data['alumnoId']);
    $materiaId = intval($data['materiaId']);
    $tareas = floatval($data['tareas'] ?? 0);
    $primerExamen = floatval($data['primerExamen'] ?? 0);
    $segundoExamen = floatval($data['segundoExamen'] ?? 0);
    $promedio = floatval($data['promedio'] ?? 0);
    $oportunidad = limpiar($data['oportunidad'] ?? 'Tercera');
    $criterios = json_encode($data['criterios'] ?? []);
    
    $sql = "INSERT INTO calificaciones (alumnoId, materiaId, tareas, primerExamen, segundoExamen, promedio, oportunidad, criterios)
            VALUES ($alumnoId, $materiaId, $tareas, $primerExamen, $segundoExamen, $promedio, '$oportunidad', '$criterios')";
    
    if ($conexion->query($sql)) {
        respuesta(['success' => true, 'id' => $conexion->insert_id]);
    } else {
        respuesta(['error' => $conexion->error], 500);
    }
}

function actualizarCalificacion() {
    global $conexion;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['id'])) {
        respuesta(['error' => 'ID requerido'], 400);
    }
    
    $id = intval($data['id']);
    $tareas = floatval($data['tareas'] ?? 0);
    $primerExamen = floatval($data['primerExamen'] ?? 0);
    $segundoExamen = floatval($data['segundoExamen'] ?? 0);
    $promedio = floatval($data['promedio'] ?? 0);
    $oportunidad = limpiar($data['oportunidad'] ?? 'Tercera');
    $criterios = json_encode($data['criterios'] ?? []);
    
    $sql = "UPDATE calificaciones SET 
            tareas = $tareas,
            primerExamen = $primerExamen,
            segundoExamen = $segundoExamen,
            promedio = $promedio,
            oportunidad = '$oportunidad',
            criterios = '$criterios'
            WHERE id = $id";
    
    if ($conexion->query($sql)) {
        respuesta(['success' => true]);
    } else {
        respuesta(['error' => $conexion->error], 500);
    }
}

function eliminarCalificacion() {
    global $conexion;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['id'])) {
        respuesta(['error' => 'ID requerido'], 400);
    }
    
    $id = intval($data['id']);
    $sql = "DELETE FROM calificaciones WHERE id = $id";
    
    if ($conexion->query($sql)) {
        respuesta(['success' => true]);
    } else {
        respuesta(['error' => $conexion->error], 500);
    }
}
?>