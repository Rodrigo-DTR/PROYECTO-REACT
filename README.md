# Proyecto PORTAL DE ANUNCIOS ITO — Resumen de herramientas React añadidas

Este documento resume las herramientas y librerías React que se añadieron o integraron en el proyecto

## Resumen (rápido)
- Animaciones: `framer-motion` — animaciones declarativas (stagger en listado de noticias).
- Notificaciones: `react-toastify` — reemplazo de `alert()` por toasts no bloqueantes.
- Formularios y validación: `react-hook-form`, `yup`, `@hookform/resolvers` 
- Gestión de autenticación: `AuthContext` (custom) + `ProtectedRoute` (custom) — manejo centralizado de usuario, token y protección de rutas.
- Modal (Portal): `src/components/Modal.jsx` — modal accesible para editar noticias.
- Estilos: `src/styles/theme.css` — sistema de diseño y variables globales.
- Manejo de archivos: validaciones cliente (tamaños) y servidor (`multer` con límites) para subir imágenes/archivos.

## Archivos clave y dónde buscar
- `src/main.jsx` — Provider de `AuthContext`, `BrowserRouter`, `ToastContainer`.
- `src/context/AuthContext.jsx` — lógica de login/logout, persistencia en `localStorage`.
- `src/components/ProtectedRoute.jsx` — componente para proteger rutas por autenticación/rol.
- `src/components/Modal.jsx` — modal usado en `AdminPanel` para editar noticias.
- `src/views/Home.jsx` — ahora usa `framer-motion` para el listado.
- `src/views/AdminPanel.jsx` — manejo crear/editar/eliminar noticias; validaciones de tamaño en cliente.
- `src/views/Login.jsx`, `src/views/Register.jsx` — toasts y lógica de autenticación (Login usa `useAuth`).
- `src/styles/theme.css` — variables y reglas globales de estilo.

## Cómo probar las novedades rápidamente
- Toasts: intenta un login con credenciales incorrectas → verás `toast.error` en lugar de `alert()`.
- Animaciones: abre la `Home` → las tarjetas de noticias deberían entrar con un pequeño efecto en cascada.
- Modal: en `AdminPanel`, pulsa `Editar` en una noticia → se abre el modal (portal).
- Subida de archivos: intenta subir una imagen mayor a 2MB → cliente rechaza y muestra un toast.

## Notas de accesibilidad y buenas prácticas
- `framer-motion` está configurado para respetar `prefers-reduced-motion`.
- Usamos transform & opacity para animaciones (GPU-acceleradas) y evitar reflow.
- Reemplazamos `alert()` por `react-toastify` para evitar que la interfaz se bloquee.
