import mysql from 'mysql2'

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',     
  database: 'ito',
  port: 3306
})

db.connect((err) => {
  if (err) {
    console.log('❌ Error al conectar:', err)
    return
  }
  console.log('✔ Conectado a MySQL')
})

export default db
