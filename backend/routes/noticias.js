import express from 'express'
const router = express.Router()
import db from '../db.js'
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

// Limitar tamaño máximo por archivo (5 MB). También validamos imagen en el handler a 2MB.
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /noticias
router.get('/', (req, res) => {
  db.query("SELECT * FROM noticias ORDER BY fecha DESC", (err, result) => {
    if (err) return res.json({ error: "Error al obtener noticias" });
    res.json(result);
  });
});

router.post(
  '/',
  upload.fields([
    { name: 'imagen', maxCount: 1 },
    { name: 'archivo', maxCount: 1 },
  ]),
  (req, res) => {
    const { titulo, contenido, rol } = req.body;

    if (rol !== 'admin')
      return res.status(403).json({ error: 'No autorizado' });

    if (!titulo || !contenido)
      return res.json({ error: 'Todos los campos son obligatorios' });

    const imagenFile =
      req.files && req.files.imagen
        ? `/uploads/${req.files.imagen[0].filename}`
        : null;
    const archivoFile =
      req.files && req.files.archivo
        ? `/uploads/${req.files.archivo[0].filename}`
        : null;

    // Validación adicional de tamaños server-side (imagen <= 2MB)
    if (req.files && req.files.imagen && req.files.imagen[0]) {
      const img = req.files.imagen[0];
      if (img.size > 2 * 1024 * 1024) {
        // eliminar archivo subido y retornar error
        fs.unlink(path.join(__dirname, '..', 'uploads', img.filename), () => {});
        return res.status(400).json({ error: 'La imagen excede el tamaño máximo de 2 MB' });
      }
    }

    db.query(
      'INSERT INTO noticias (titulo, contenido, imagen_url, archivo_url) VALUES (?, ?, ?, ?)',
      [titulo, contenido, imagenFile, archivoFile],
      (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ error: 'Error al crear noticia' });
        }

        // Devolver la noticia creada (optimizar cliente para no refetchear todo)
        const created = {
          id: result.insertId,
          titulo,
          contenido,
          imagen_url: imagenFile,
          archivo_url: archivoFile,
          fecha: new Date(),
        };

        res.json({ message: 'Noticia creada correctamente', noticia: created });
      }
    );
  }
);

// --------------------------
// EDITAR noticia
// --------------------------
router.put(
  '/:id',
  upload.fields([
    { name: 'imagen', maxCount: 1 },
    { name: 'archivo', maxCount: 1 },
  ]),
  (req, res) => {
    const { titulo, contenido, rol } = req.body;
    const id = req.params.id;

    if (rol !== 'admin')
      return res.status(403).json({ error: 'No autorizado' });

    if (!titulo || !contenido)
      return res.json({ error: 'Todos los campos son obligatorios' });

    const imagenFile =
      req.files && req.files.imagen
        ? `/uploads/${req.files.imagen[0].filename}`
        : null;
    const archivoFile =
      req.files && req.files.archivo
        ? `/uploads/${req.files.archivo[0].filename}`
        : null;

    // Construir SET dinámico: solo cambiamos columnas con nuevos archivos
    const campos = ['titulo = ?', 'contenido = ?'];
    const valores = [titulo, contenido];

    if (imagenFile !== null) {
      campos.push('imagen_url = ?');
      valores.push(imagenFile);
    }
    if (archivoFile !== null) {
      campos.push('archivo_url = ?');
      valores.push(archivoFile);
    }

    valores.push(id);

    const sql = `UPDATE noticias SET ${campos.join(', ')} WHERE id = ?`;

    db.query(sql, valores, (err) => {
      if (err) {
        console.error(err);
        return res.json({ error: 'Error al actualizar noticia' });
      }
      res.json({ message: 'Noticia actualizada correctamente' });
    });
  }
);

// --------------------------
// ELIMINAR noticia
// --------------------------
router.delete('/:id', (req, res) => {
  const { rol } = req.body;
  const id = req.params.id;

  if (rol !== 'admin')
    return res.status(403).json({ error: 'No autorizado' });

  db.query(
    "DELETE FROM noticias WHERE id = ?",
    [id],
    (err) => {
      if (err) return res.json({ error: "Error al eliminar noticia" });

      res.json({ message: "Noticia eliminada correctamente" });
    }
  );
});

export default router