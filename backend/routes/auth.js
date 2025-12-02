import express from 'express'
const router = express.Router()
import db from '../db.js'
import bcrypt from 'bcrypt';
//REGISTRO
router.post('/register', async (req, res) => {
  const { nombre, email, password } = req.body;

  if (!nombre || !email || !password) {
    return res.json({ error: "Todos los campos son obligatorios" });
  }

  db.query("SELECT * FROM usuarios WHERE email = ?", [email], async (err, result) => {
    if (err) return res.json({ error: "Error en el servidor" });

    if (result.length > 0)
      return res.json({ error: "El usuario ya existe" });

    const hash = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, 'user')",
      [nombre, email, hash],
      (err2) => {
        if (err2) return res.json({ error: "Error al registrar usuario" });
        res.json({ message: "Usuario registrado correctamente" });
      }
    );
  });
});

//LOGIN
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Faltan campos" });
  }

  db.query("SELECT * FROM usuarios WHERE email = ?", [email], async (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Error en el servidor" });
    }

    if (!result.length) {
      return res.status(401).json({ error: "Usuario incorrecto" });
    }

    const usuario = result[0];
    const ok = await bcrypt.compare(password, usuario.password);

    if (!ok) {
      return res.status(401).json({ error: "Contraseña incorrecta" });
    }

    res.json({
      message: "Login exitoso",
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });
  });
});

export default router