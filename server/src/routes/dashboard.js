const express = require('express')
const SensorReading = require('../models/SensorReading')
const router = express.Router()

let demoPumpOn = false
let irrigationMode = 'manual'

let demoReading = {
  soilMoisture: 42,
  temperature: 29,
  humidity: 61
}
function applyAutomaticControl(soilMoisture) {
  if (irrigationMode !== 'auto') return

  if (soilMoisture < 30) {
    demoPumpOn = true
  } else if (soilMoisture >= 60) {
    demoPumpOn = false
  }
}

router.get('/', async (req, res, next) => {
  try {
    let reading = demoReading
    if (require('mongoose').connection.readyState === 1) {
      const latest = await SensorReading.findOne().sort({ createdAt: -1 }).lean()
      if (latest) reading = latest
    }
    res.json({
  reading,
  pumpOn: demoPumpOn,
  irrigationMode
})
  } catch (err) { next(err) }
})

// Manual pump toggle
router.post('/pump/toggle', (req, res) => {
  if (irrigationMode === 'auto') {
    return res.status(403).json({
      message: 'Manual pump control is disabled in Auto mode',
      pumpOn: demoPumpOn
    })
  }

  demoPumpOn = !demoPumpOn

  res.json({
    pumpOn: demoPumpOn,
    message: 'Pump command updated. ESP32 can now read the desired state.'
  })
})

// ESP32 pump status endpoint
router.get('/pump/status', (req, res) => {
  res.json({
    pumpOn: demoPumpOn,
    irrigationMode
  })
})
router.post('/irrigation/mode', (req, res) => {
  const { mode } = req.body

  if (!['auto', 'manual'].includes(mode)) {
    return res.status(400).json({
      message: 'Mode must be auto or manual'
    })
  }

  irrigationMode = mode

  res.json({
    irrigationMode,
    message: `Irrigation mode changed to ${mode}`
  })
})

router.post('/readings', async (req, res, next) => {
  try {
    const { deviceId, soilMoisture, temperature, humidity } = req.body
    if ([soilMoisture, temperature, humidity].some(v => typeof v !== 'number')) {
      return res.status(400).json({ message: 'soilMoisture, temperature and humidity must be numbers' })
    }
   if (require('mongoose').connection.readyState !== 1) {
  demoReading = { soilMoisture, temperature, humidity }

  applyAutomaticControl(soilMoisture)

  return res.status(201).json({
    message: 'Reading accepted in demo memory mode',
    reading: demoReading,
    pumpOn: demoPumpOn
  })
}
   const reading = await SensorReading.create({
  deviceId,
  soilMoisture,
  temperature,
  humidity
})

applyAutomaticControl(soilMoisture)

res.status(201).json({
  message: 'Reading saved',
  reading,
  pumpOn: demoPumpOn
})
  } catch (err) { next(err) }
})
// Get sensor history
router.get('/history', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = 10
    const skip = (page - 1) * limit

    const readings = await SensorReading.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const totalRecords = await SensorReading.countDocuments()
    const totalPages = Math.ceil(totalRecords / limit)

    res.json({
      readings,
      currentPage: page,
      totalPages,
      totalRecords
    })
  } catch (err) {
    next(err)
  }
})
module.exports = router
