require('dotenv').config({
  path: require('path').resolve(__dirname, '../.env')
});
const SensorReading = require('./models/SensorReading')
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const dashboardRoutes = require('./routes/dashboard')

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Smart Irrigation API is running' }))
app.use('/api/dashboard', dashboardRoutes)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
})

const PORT = process.env.PORT || 5000

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API running at http://localhost:${PORT}`)
    })

    console.log('Automatic sensor simulation started')

    setInterval(async () => {
      try {
        const reading = await SensorReading.create({
          deviceId: 'demo-sensor-01',
          soilMoisture: Math.round(35 + Math.random() * 30),
          temperature: Math.round(25 + Math.random() * 10),
          humidity: Math.round(50 + Math.random() * 30)
        })

        console.log('Sensor data saved:', reading.soilMoisture)
      } catch (error) {
        console.error('Sensor save failed:', error.message)
      }
    }, 6000)
  })
  .catch(err => {
    console.error('Database connection failed:', err.message)
    process.exit(1)
  })