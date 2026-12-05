
import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";


const API = 'https://smart-irrigation-mern.onrender.com/api'

type Reading = {
  _id?: string
  deviceId?: string
  soilMoisture: number
  temperature: number
  humidity: number
  createdAt?: string
}

type Dashboard = {
  reading: Reading | null
  pumpOn: boolean
  irrigationMode: 'auto' | 'manual'
}


export default function App() {
 const [data, setData] = useState<Dashboard>({
  reading: null,
  pumpOn: false,
  irrigationMode: 'manual'
})
  const [currentPage, setCurrentPage] = useState(1)
const pageSize = 10
  const [timeRange, setTimeRange] = useState('24h')
  const [totalRecords, setTotalRecords] = useState(0)
const [totalPages, setTotalPages] = useState(1)

  const [history, setHistory] = useState<Reading[]>([])
  const [message, setMessage] = useState('Connecting to server...')
  const [busy, setBusy] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')
  

const paginatedHistory = history.slice(
  (currentPage - 1) * pageSize,
  currentPage * pageSize
)
useEffect(() => {
  if (currentPage > totalPages) {
    setCurrentPage(Math.max(1, totalPages))
  }
}, [currentPage, totalPages])

  // Load dashboard data
  async function load() {
    try {
      const res = await fetch(`${API}/dashboard`)

      if (!res.ok) {
        throw new Error('API request failed')
      }

      const json = await res.json()
      setData(json)
      setMessage('Backend connected')
    } catch {
      setMessage('Cannot reach backend. Start the server on port 5000.')
    }
  }

  // Load sensor history from MongoDB
  async function loadHistory() {
  setHistoryLoading(true)
  setHistoryError('')

  try {
    const res = await fetch(
      `${API}/dashboard/history?page=${currentPage}`
    )

    if (!res.ok) {
      throw new Error('History request failed')
    }

    const json = await res.json()

    setHistory(json.readings)
    setTotalRecords(json.totalRecords)
    setTotalPages(json.totalPages)

  } catch (error) {
    setHistoryError(
      error instanceof Error
        ? error.message
        : 'Failed to load sensor history'
    )
  } finally {
    setHistoryLoading(false)
  }
}

  // Toggle simulated pump
  async function togglePump() {
    setBusy(true)

    try {
      const res = await fetch(
        `${API}/dashboard/pump/toggle`,
        { method: 'POST' }
      )

      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.message || 'Pump update failed')
      }

      await load()
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Request failed'
      )
    } finally {
      setBusy(false)
    }
  }
  async function changeIrrigationMode(mode: 'auto' | 'manual') {
  setBusy(true)

  try {
    const res = await fetch(`${API}/dashboard/irrigation/mode`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ mode })
    })

    const json = await res.json()

    if (!res.ok) {
      throw new Error(json.message || 'Mode change failed')
    }

    await load()

    setMessage(`Irrigation mode changed to ${mode.toUpperCase()}`)
  } catch (error) {
    setMessage(
      error instanceof Error
        ? error.message
        : 'Mode change failed'
    )
  } finally {
    setBusy(false)
  }
}

  // Refresh dashboard and history every 5 seconds
  useEffect(() => {
    load()
    loadHistory()

    const id = setInterval(() => {
      load()
      loadHistory()
    }, 5000)

    return () => clearInterval(id)
  }, [])

  const r = data.reading
  const filteredHistory = history.filter((item) => {
  if (!item.createdAt) return false

  const readingTime = new Date(item.createdAt).getTime()
  const now = Date.now()

  if (timeRange === '1h') {
    return now - readingTime <= 60 * 60 * 1000
  }

  if (timeRange === '24h') {
    return now - readingTime <= 24 * 60 * 60 * 1000
  }

  if (timeRange === '7d') {
    return now - readingTime <= 7 * 24 * 60 * 60 * 1000
  }

  return true
})

const chartData = filteredHistory
  .slice()
  .reverse()
  .map((item) => ({
    time: item.createdAt
      ? new Date(item.createdAt).toLocaleTimeString()
      : 'Unknown',
    moisture: item.soilMoisture,
    temperature: item.temperature,
    humidity: item.humidity,
  }))
 

  return (
    <main className="page">

      {/* Header */}
      <header>
        <div className="logo">🌱</div>

        <div>
          <small>SMART AGRICULTURE</small>
          <h1>Smart Irrigation</h1>
        </div>

        <span className="pill">MERN prototype</span>
      </header>

      {/* Farm overview */}
      <section className="hero">
        <small>FARM OVERVIEW</small>

        <h2>Grow more. Waste less water.</h2>

        <p>
          Monitor field conditions and make informed
          irrigation decisions.
        </p>
      </section>

      {/* Backend status */}
      <p className="connection">
        ● {message}
      </p>

      {/* Sensor cards */}
      <section className="cards">

        <article>
          <small>Soil moisture</small>

          <strong>
            {r ? `${r.soilMoisture}%` : '--'}
          </strong>

          <p>Latest sensor reading</p>
          <p
  className={
    !r
      ? ''
      : r.soilMoisture < 30
        ? 'moisture-low'
        : r.soilMoisture <= 60
          ? 'moisture-normal'
          : 'moisture-high'
  }
>
  {!r
    ? 'Waiting for sensor'
    : r.soilMoisture < 30
      ? '⚠ Low moisture - irrigation needed'
      : r.soilMoisture <= 60
        ? 'Normal moisture level'
        : 'Good moisture level'}
</p>
        </article>

        <article>
          <small>Temperature</small>

          <strong>
            {r ? `${r.temperature}°C` : '--'}
          </strong>

          <p>Air temperature</p>
        </article>

        <article>
          <small>Humidity</small>

          <strong>
            {r ? `${r.humidity}%` : '--'}
          </strong>

          <p>Relative humidity</p>
        </article>

      </section>

      {/* Pump control */}
      <section className="pump">

        <div>
          <small>IRRIGATION CONTROL (SIMULATED)</small>

          <h3>
            Water pump: {data.pumpOn ? 'ON' : 'OFF'}
          </h3>

          <p>
            Demo control only. No physical pump is connected.
          </p>
        </div>
        <div>
  <p>
    Irrigation Mode: <strong>{data.irrigationMode.toUpperCase()}</strong>
  </p>

  <button
    disabled={busy || data.irrigationMode === 'auto'}
    onClick={() => changeIrrigationMode('auto')}
  >
    Auto Mode
  </button>

  <button
    disabled={busy || data.irrigationMode === 'manual'}
    onClick={() => changeIrrigationMode('manual')}
  >
    Manual Mode
  </button>
</div>

        <button
  disabled={busy || data.irrigationMode === 'auto'}
  onClick={togglePump}
>
          {busy
            ? 'Please wait...'
            : data.pumpOn
              ? 'Turn pump OFF'
              : 'Turn pump ON'}
        </button>

      </section>

      {/* AI prediction */}
      <section className="note">
        <b>AI water prediction</b>

        <p>
          Not enabled yet. We will add a trained model
          after collecting real sensor and weather data.
        </p>
      </section>

      {/* Sensor history */}
      <section className="history">

        <div className="history-header">
          <div>
            <small>SENSOR MONITORING</small>

            <h2>Sensor History</h2>

            <p>
              Historical readings retrieved from MongoDB.
            </p>
          </div>

          <button
            disabled={historyLoading}
            onClick={loadHistory}
          >
            {historyLoading
              ? 'Loading...'
              : 'Refresh History'}
          </button>
        </div>

        <div className="history-summary">
          <div>
            <small>Total Records</small>

            <strong>{totalRecords}</strong>
          </div>

          <div>
            <small>Latest Moisture</small>

            <strong>
              {history.length > 0
                ? `${history[0].soilMoisture}%`
                : '--'}
            </strong>
          </div>

          <div>
            <small>Latest Temperature</small>

            <strong>
              {history.length > 0
                ? `${history[0].temperature}°C`
                : '--'}
            </strong>
          </div>
        </div>

        {historyError && (
          <p className="history-error">
            {historyError}
          </p>
        )}

        <div className="table-container">

          <table>

            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Device</th>
                <th>Soil Moisture</th>
                <th>Temperature</th>
                <th>Humidity</th>
              </tr>
            </thead>

            <tbody>

              {history.length === 0 && !historyLoading && (
                <tr>
                  <td colSpan={5}>
                    No sensor records found.
                  </td>
                </tr>
              )}

             {history.map((item, index) => (
                <tr key={item._id || index}>

                  <td>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : 'Unknown'}
                  </td>

                  <td>
                    {item.deviceId || 'Demo Sensor'}
                  </td>

                  <td>
                    {item.soilMoisture}%
                  </td>

                  <td>
                    {item.temperature}°C
                  </td>

                  <td>
                    {item.humidity}%
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
        <div className="pagination">
  <button
    disabled={currentPage === 1}
    onClick={() => setCurrentPage(currentPage - 1)}
  >
    Previous
  </button>

 <span>
  Showing {totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1}
  {' - '}
  {Math.min(currentPage * pageSize, totalRecords)}
  {' of '}
  {totalRecords} records
</span>

  <button
    disabled={currentPage >= totalPages}
    onClick={() => setCurrentPage(currentPage + 1)}
  >
    Next
  </button>
</div>
        

        <p className="history-footer">
  Showing page {currentPage} of {totalPages}.
  Automatically refreshes every 5 seconds.
</p>
      </section>
      <section className="charts-section">
  <h2>Sensor Analytics</h2>
  <div className="chart-filter">
  <label>View history: </label>

  <select
    value={timeRange}
    onChange={(e) => setTimeRange(e.target.value)}
  >
    <option value="1h">Last 1 Hour</option>
    <option value="24h">Last 24 Hours</option>
    <option value="7d">Last 7 Days</option>
    <option value="all">All Records</option>
  </select>
</div>

<p>
  Showing {filteredHistory.length} sensor records
</p>

  <div className="chart-card">
    <h3>Soil Moisture History (%)</h3>

    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="moisture"
          stroke="#16a34a"
          strokeWidth={3}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>

  <div className="chart-card">
    <h3>Temperature History (°C)</h3>

    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="temperature"
          stroke="#f97316"
          strokeWidth={3}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>

  <div className="chart-card">
    <h3>Humidity History (%)</h3>

    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="humidity"
          stroke="#2563eb"
          strokeWidth={3}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
</section>

      {/* Footer */}
      <footer>
        Smart Irrigation · Development prototype
      </footer>

    </main>
  )
}
