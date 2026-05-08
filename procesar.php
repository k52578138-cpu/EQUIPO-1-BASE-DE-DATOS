<?php
include 'conexion.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nombre = $_POST['nombre_alumno'];

    // Insertar el dato en la tabla 'alumnos'
    $sql = "INSERT INTO alumnos (nombre_completo) VALUES ('$nombre')";

    if (mysqli_query($conexion, $sql)) {
        echo "<h3>¡Éxito! El dato se guardó correctamente.</h3>";
        echo "<a href='index.php'>Volver a la página de prueba</a>";
    } else {
        echo "Error: " . $sql . "<br>" . mysqli_error($conexion);
    }
}
?>