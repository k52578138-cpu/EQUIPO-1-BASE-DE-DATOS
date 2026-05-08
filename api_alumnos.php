<?php
include 'config.php';

$metodo = $_SERVER['REQUEST_METHOD'];

switch($metodo) {
    case 'GET':
        obtenerAlumnos();
        break;
    case 'POST':
        crearAlumno();
        break;
    case 'PUT':
        actualizarAlumno();
        break;
    case 'DELETE':
        eliminarAlumno();
        break;
    default:
        respuesta(['error' => 'Método no permitido'], 405);
}

function obtenerAlumnos() {
    global $conexion;
    
    $sql = "SELECT id, numeroLista, nombre, matricula, carrera, materiasInscritas, promedioGeneral FROM alumnos ORDER BY numeroLista ASC";
    $resultado = $conexion->query($sql);
    
    if (!$resultado) {
        respuesta(['error' => $conexion->error], 500);
    }
    
    $alumnos = [];
    while($fila = $resultado->fetch_assoc()) {
        $fila['materiasInscritas'] = json_decode($fila['materiasInscritas'] ?? '[]', true);
        $alumnos[] = $fila;
    }
    
    respuesta(['success' => true, 'data' => $alumnos]);
}

function crearAlumno() {
    global $conexion;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!$data || !isset($data['nombre'], $data['matricula'], $data['numeroLista'])) {
        respuesta(['error' => 'Datos incompletos'], 400);
    }
    
    $numeroLista = limpiar($data['numeroLista']);
    $nombre = limpiar($data['nombre']);
    $matricula = limpiar($data['matricula']);
    $carrera = limpiar($data['carrera'] ?? 'Sin especificar');
    $materiasInscritas = json_encode($data['materiasInscritas'] ?? []);
    $promedioGeneral = floatval($data['promedioGeneral'] ?? 0);
    
    $sql = "INSERT INTO alumnos (numeroLista, nombre, matricula, carrera, materiasInscritas, promedioGeneral) 
            VALUES ('$numeroLista', '$nombre', '$matricula', '$carrera', '$materiasInscritas', $promedioGeneral)";
    
    if ($conexion->query($sql)) {
        respuesta(['success' => true, 'id' => $conexion->insert_id, 'mensaje' => 'Alumno creado correctamente']);
    } else {
        respuesta(['error' => $conexion->error], 500);
    }
}

function actualizarAlumno() {
    global $conexion;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!$data || !isset($data['id'])) {
        respuesta(['error' => 'ID requerido'], 400);
    }
    
    $id = intval($data['id']);
    $nombre = limpiar($data['nombre'] ?? '');
    $matricula = limpiar($data['matricula'] ?? '');
    $numeroLista = limpiar($data['numeroLista'] ?? '');
    $carrera = limpiar($data['carrera'] ?? '');
    $promedioGeneral = floatval($data['promedioGeneral'] ?? 0);
    $materiasInscritas = json_encode($data['materiasInscritas'] ?? []);
    
    $sql = "UPDATE alumnos SET 
            nombre = '$nombre',
            matricula = '$matricula',
            numeroLista = '$numeroLista',
            carrera = '$carrera',
            promedioGeneral = $promedioGeneral,
            materiasInscritas = '$materiasInscritas'
            WHERE id = $id";
    
    if ($conexion->query($sql)) {
        respuesta(['success' => true, 'mensaje' => 'Alumno actualizado']);
    } else {
        respuesta(['error' => $conexion->error], 500);
    }
}

function eliminarAlumno() {
    global $conexion;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!$data || !isset($data['id'])) {
        respuesta(['error' => 'ID requerido'], 400);
    }
    
    $id = intval($data['id']);
    
    // Primero eliminar las calificaciones asociadas
    $conexion->query("DELETE FROM calificaciones WHERE alumnoId = $id");
    
    // Luego eliminar el alumno
    $sql = "DELETE FROM alumnos WHERE id = $id";
    
    if ($conexion->query($sql)) {
        respuesta(['success' => true, 'mensaje' => 'Alumno eliminado']);
    } else {
        respuesta(['error' => $conexion->error], 500);
    }
}
?>