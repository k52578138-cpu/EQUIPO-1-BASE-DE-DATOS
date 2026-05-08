<?php
include 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respuesta(['error' => 'Método no permitido'], 405);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['usuario'], $data['password'])) {
    respuesta(['error' => 'Usuario y contraseña requeridos'], 400);
}

$usuario = limpiar($data['usuario']);
$password = limpiar($data['password']);

// Buscar usuario en la base de datos
$sql = "SELECT id, usuario FROM usuarios WHERE usuario = '$usuario' AND password = '$password'";
$resultado = $conexion->query($sql);

if ($resultado && $resultado->num_rows > 0) {
    $fila = $resultado->fetch_assoc();
    respuesta(['success' => true, 'usuario' => $fila['usuario'], 'id' => $fila['id']]);
} else {
    respuesta(['error' => 'Usuario o contraseña incorrectos'], 401);
}
?>