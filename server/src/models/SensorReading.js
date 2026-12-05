const mongoose = require('mongoose')

const sensorReadingSchema = new mongoose.Schema({
  deviceId: { type: String, default: 'esp32-01', index: true },
  soilMoisture: { type: Number, required: true, min: 0, max: 100 },
  temperature: { type: Number, required: true },
  humidity: { type: Number, required: true, min: 0, max: 100 }
}, { timestamps: true })

// Automatically delete sensor records older than 30 days
sensorReadingSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 30 * 24 * 60 * 60 }
)

module.exports = mongoose.model('SensorReading', sensorReadingSchema)