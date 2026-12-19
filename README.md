# NAKSHATRA — AI Voice Assistant

> Your personal intelligent voice assistant with holographic UI

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Expo Go app on your phone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) | [iOS](https://apps.apple.com/app/expo-go/id982107779))
- Both phone and laptop on **same Wi-Fi**

### Run the App

```bash
cd nakshatra
npm install
npx expo start
```

Then:
- **Android**: Scan the QR code with the Expo Go app
- **iOS**: Scan QR code with Camera app
- **Browser**: Press `w` for web version

---

## 🔑 API Keys Setup (for full features)

### 1. Gemini API Key (Free AI responses)
1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Click **Get API Key** → Create new key
3. Copy the key (starts with `AIza...`)
4. In NAKSHATRA: **Settings → API Keys → Gemini API Key**

### 2. ElevenLabs API Key (Human-like voice)
1. Go to [elevenlabs.io](https://elevenlabs.io) → Sign up free
2. Go to **Profile → API Key** → Copy it
3. For Voice ID: Go to **Voices** → Pick a voice → Copy the ID from URL
4. In NAKSHATRA: **Settings → API Keys → ElevenLabs**

> Without API keys, NAKSHATRA works offline with built-in responses and device TTS voice.

---

## 📱 Features

| Feature | Status |
|---|---|
| Google Sign-In | ✅ Simulated (replace with real OAuth) |
| First-time Setup Wizard | ✅ |
| Wake Word Detection | ✅ Customizable |
| Holographic Ring Animation | ✅ |
| Edge Screen Lighting | ✅ |
| Gemini AI Brain | ✅ (needs API key) |
| Human-like Voice (ElevenLabs) | ✅ (needs API key) |
| Device TTS Fallback | ✅ Always works |
| Chat History | ✅ |
| Personality Modes | ✅ 4 modes |
| Male/Female Voice | ✅ |
| Settings Customization | ✅ |
| Local Storage (no cloud) | ✅ |
| Android | ✅ Primary |
| iOS | ✅ |
| Web/Laptop | ✅ |

---

## 🎙️ Wake Word

Default: **"nakshatra"**

Change it in: **Settings → Wake Word**

Options: `nakshatra` · `hey nakshatra` · `nova` · `naks` · custom

---

## 🤖 Personality Modes

| Mode | Style |
|---|---|
| Professional | Helpful, efficient, clear |
| Friendly | Warm, casual, conversational |
| Formal | Precise, structured, detailed |
| JARVIS Mode | Sophisticated, witty, sharp |

---

## 🏗️ Project Structure

```
nakshatra/
├── App.js                      # Entry point
├── babel.config.js             # Reanimated plugin
├── app.json                    # Expo config
├── src/
│   ├── components/
│   │   ├── HolographicRing.js  # Main ring animation
│   │   └── EdgeLighting.js     # Screen border glow
│   ├── context/
│   │   └── AppContext.js       # Global state
│   ├── navigation/
│   │   └── AppNavigator.js     # Screen navigation
│   ├── screens/
│   │   ├── SplashScreen.js     # Boot animation
│   │   ├── LoginScreen.js      # Google sign-in
│   │   ├── SetupScreen.js      # First-time setup wizard
│   │   ├── HomeScreen.js       # Main voice interface
│   │   ├── ChatScreen.js       # Text chat with history
│   │   └── SettingsScreen.js   # All settings
│   ├── services/
│   │   ├── GeminiService.js    # Google Gemini AI
│   │   └── VoiceService.js     # TTS (ElevenLabs + device)
│   └── utils/
│       └── theme.js            # Colors, fonts, spacing
```

---

## 🔧 Add Real Google Sign-In

Replace the mock in `LoginScreen.js` with:

```bash
npx expo install expo-auth-session expo-web-browser
```

Then follow [Expo Auth Session docs](https://docs.expo.dev/guides/authentication/#google).

---

## 📦 Build for Android APK

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

---

## 🎨 UI Colors

| Color | Use |
|---|---|
| `#00F5FF` | Accent / ring glow |
| `#00B4D8` | Primary |
| `#000000` | Background |
| `#0A0A1A` | Cards |
| `#FFFFFF` | Text |

---

Built with ❤️ — NAKSHATRA v1.0
