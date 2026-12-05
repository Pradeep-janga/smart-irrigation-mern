import React, { useEffect, useState } from 'react'
import { SafeAreaView, ScrollView, Text, View, Pressable, StyleSheet } from 'react-native'
import { StatusBar } from 'expo-status-bar'

// Android emulator: http://10.0.2.2:5000/api
// Physical Android phone: replace with your computer's Wi-Fi IPv4 address.
const API_URL = 'http://10.0.2.2:5000/api'

export default function App() {
  const [dashboard, setDashboard] = useState({ reading: null, pumpOn: false })
  const [status, setStatus] = useState('Connecting to backend...')
  const [busy, setBusy] = useState(false)

  async function loadDashboard() {
    try {
      const response = await fetch(`${API_URL}/dashboard`)
      if (!response.ok) throw new Error('API request failed')
      setDashboard(await response.json())
      setStatus('Backend connected')
    } catch {
      setStatus('Cannot connect. Check that backend is running and API_URL is correct.')
    }
  }

  async function togglePump() {
    setBusy(true)
    try {
      const response = await fetch(`${API_URL}/dashboard/pump/toggle`, { method: 'POST' })
      if (!response.ok) throw new Error('Pump request failed')
      await loadDashboard()
    } catch (error) {
      setStatus(error.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => { loadDashboard() }, [])
  const reading = dashboard.reading

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.kicker}>SMART AGRICULTURE</Text>
        <Text style={styles.title}>🌱 Smart Irrigation</Text>
        <Text style={styles.status}>● {status}</Text>

        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Farm overview</Text>
          <Text style={styles.heroText}>Grow more. Waste less water.</Text>
        </View>

        <Metric title="Soil moisture" value={reading ? `${reading.soilMoisture}%` : '--'} />
        <Metric title="Temperature" value={reading ? `${reading.temperature}°C` : '--'} />
        <Metric title="Humidity" value={reading ? `${reading.humidity}%` : '--'} />

        <View style={styles.card}>
          <Text style={styles.label}>PUMP CONTROL (SIMULATED)</Text>
          <Text style={styles.value}>{dashboard.pumpOn ? 'ON' : 'OFF'}</Text>
          <Text style={styles.hint}>Demo only. No physical pump command is sent.</Text>
          <Pressable disabled={busy} onPress={togglePump} style={styles.button}>
            <Text style={styles.buttonText}>{busy ? 'Please wait...' : dashboard.pumpOn ? 'Turn OFF' : 'Turn ON'}</Text>
          </Pressable>
        </View>

        <Metric title="AI water prediction" value="Coming soon" />
      </ScrollView>
    </SafeAreaView>
  )
}

function Metric({ title, value }) {
  return <View style={styles.card}>
    <Text style={styles.label}>{title}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f3f7f2' },
  container: { padding: 20, paddingTop: 35 },
  kicker: { color: '#568064', fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  title: { color: '#183326', fontSize: 25, fontWeight: '800', marginTop: 6 },
  status: { color: '#39764a', marginTop: 12, fontSize: 12 },
  hero: { backgroundColor: '#176337', borderRadius: 18, padding: 22, marginVertical: 20 },
  heroTitle: { color: '#c9f4d2', fontWeight: '700' },
  heroText: { color: 'white', fontSize: 22, fontWeight: '800', marginTop: 8 },
  card: { backgroundColor: 'white', borderRadius: 16, padding: 18, marginBottom: 13, borderWidth: 1, borderColor: '#e1eae0' },
  label: { color: '#587160', fontSize: 13, fontWeight: '700' },
  value: { color: '#183326', fontSize: 26, fontWeight: '800', marginTop: 9 },
  hint: { color: '#728176', fontSize: 12, marginTop: 5 },
  button: { backgroundColor: '#166534', padding: 13, borderRadius: 10, marginTop: 15, alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: '800' }
})
