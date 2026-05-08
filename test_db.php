<?php
include 'conexion.php';

echo "<h2>Prueba de Conexión al Sistema de Control Escolar</h2>";

$sql = "SELECT * FROM alumnos";
$res = mysqli_query($conexion, $sql);

if ($res) {
    echo "Conexión exitosa. Alumnos registrados: " . mysqli_num_rows($res);
} else {
    echo "Error en la consulta: " . mysqli_error($conexion);
}
?>