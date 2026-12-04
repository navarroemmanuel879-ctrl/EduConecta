# Bitácora y plan de pruebas
## Comprobaciones realizadas
- Análisis sintáctico JavaScript con `node --check` (verificar los tres archivos).
- Inspección de estructura, referencias locales y vistas HTML.
- Intento de navegación Chromium: bloqueado por política del entorno; sin ejecución de interacciones ni capturas del navegador.
- Intento de solicitud API: DNS no disponible en el entorno. El resultado real y CORS quedan por verificar.

## Pendientes para el equipo (no ejecutadas)
1. Abrir Inicio, comprobar enlaces, menú y consola.
2. Registrar una cuenta ficticia; probar error de contraseñas diferentes y correo repetido.
3. Entrar con estudiante y consultar vacantes, filtrar y postularse a Desarrollo web. Abrir Postulaciones y confirmar Pendiente; recargar.
4. Cerrar sesión, acceder con empresa y aceptar la candidatura. Crear, editar y eliminar una vacante propia. Confirmar que no aparecen vacantes ajenas en gestión.
5. Acceder como admin y verificar gestión global y usuarios. Probar que un estudiante no acceda a gestion.html o usuarios.html, y sin sesión redirija a login.
6. En API externa, consultar y comprobar GET 200 en Network, JSON y tarjetas con enlaces originales. Desconectar Internet y verificar aviso de caché.
7. En DevTools comprobar cada vista a 360x640, 390x844, 768x1024, 1024x768, 1366x768, 1920x1080 y en móvil real. Tomar capturas de cada vista. Validar HTML en https://validator.w3.org/.
8. Registrar fecha, integrante, dispositivo, resultado real y captura; documentar correcciones y commits.
