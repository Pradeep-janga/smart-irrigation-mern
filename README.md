# Smart Irrigation — MERN + React Native starter

This starter contains:
- `client/`: React + Vite + TypeScript web dashboard
- `server/`: Express + MongoDB API
- `mobile/`: Expo React Native Android app
- `ai-model/`: placeholder for the future Python prediction service
- `esp32/`: placeholder for future ESP32 firmware

## Requirements
Node.js LTS, npm, MongoDB Atlas account (or local MongoDB), Expo Go on Android for quick testing.

## Start the backend
```powershell
cd server
Copy-Item .env.example .env
# Edit .env and put your MongoDB connection string in MONGODB_URI
npm install
npm run dev
```
API health: http://localhost:5000/api/health

## Start the web app (new terminal)
```powershell
cd client
npm install
npm run dev
```
Open the Vite URL shown in the terminal.

## Start the mobile app (new terminal)
```powershell
cd mobile
npm install
npx expo start
```
Install Expo Go on your Android phone and scan the QR code. Phone and computer should be on the same Wi-Fi.
For a physical phone, set `API_URL` in `mobile/App.js` to your computer's LAN IP, e.g. `http://192.168.1.10:5000/api`.
For Android emulator, use `http://10.0.2.2:5000/api`.

## Important
This is a development starter. Sensor values are sample/demo values until ESP32/MQTT integration is added. Pump control is simulated by an API state and must not be connected to a real pump until electrical safety, relay ratings, fail-safe behavior and manual override are tested.
