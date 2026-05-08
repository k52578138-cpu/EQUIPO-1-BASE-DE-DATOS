<?php 
include 'conexion.php'; 
?>
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Prueba de Conexión - Sistema Docentes</title>
</head>
<body>
<h1>Prueba de Registro de Alumnos</h1>

<form action="procesar.php" method="POST">
    <label>Nombre del Alumno:</label>
    <input type="text" name="nombre_alumno" required>
    <button type="submit">Guardar en Base de Datos</button>
</form>

<hr>

<h2>Alumnos en la Base de Datos:</h2>
<ul>
<?php
$query = "SELECT nombre_completo FROM alumnos";
$resultado = mysqli_query($conexion, $query);

while($fila = mysqli_fetch_assoc($resultado)) {
    echo "<li>" . htmlspecialchars($fila['nombre_completo']) . "</li>";
}
?>
</ul>
</body>
</html>