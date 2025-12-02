import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

import authRoutes from './routes/auth.js'
import noticiasRoutes from './routes/noticias.js'

const app = express()

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.use('/auth', authRoutes)
app.use('/noticias', noticiasRoutes)

app.listen(3000, () => {
  console.log('✔ Servidor corriendo en http://localhost:3000')
})
