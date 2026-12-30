# Super 1000 · 3D Rice Mill Operator Trainer

An offline-first, white-label interactive **3D operator training simulator** for **1000 kg/h combined automatic rice mills** (`24 kW / 33 hp`, `380V / 50Hz` 3-phase, `1350 kg`), built specifically for **Android phones** and desktop/tablet browsers in **English, Sinhala (`සිංහල`), and Tamil (`தமிழ்`)**.

## Features

- **Procedural 3D Digital Twin (Three.js / React Three Fiber)**
  - Solid, **X-Ray Cutaway**, and **Exploded** views.
  - All 6 processing stages modeled and clickable:
    1. Feed Hopper & Single Bucket Elevator
    2. Pre-Cleaner & Suction Destoner
    3. Rubber-Roller Paddy Husker (live gap adjustment & differential-speed counter-rotation)
    4. Gravity Paddy Separator (oscillating tray + re-husking return loop)
    5. Jet-Air Emery Roller Whitener (slotted screen, abrasive roll, cooling jet-air, brass nameplate)
    6. Rice Grader Sifter & Cyclone Bran Collector
  - Interactive 3D Control Console with live LED ammeters and clickable red **Emergency Stop** button.
  - Real-time `InstancedMesh` grain-flow simulation (paddy, stones, husk, brown rice, white rice, broken grains, bran dust, and re-husking loop).
- **Live Milling Physics Simulator**
  - Controls: 7 individual 3-phase motors, Auto Start/Stop, E-Stop, Intake Feed Gate, Husker Roller Gap (`0.5–1.5 mm`), Whitener Pressure Gate, Jet-Air Suction, and Paddy Moisture (`10–20%`).
  - Live readouts: Throughput (`kg/h`), Head Rice Yield (`%`), Broken Rice (`%`), Husking Rate (`%`), Whitening Degree (`%`), Grain Temp (`°C`), and 3-phase motor currents (`A`).
  - Sequence violation alerts, wet-bran clog/overload simulation, and paddy condition presets.
- **Hands-On Lessons & Troubleshooting Lab**
  - Step-by-step guided SOPs (Safe Startup Sequence, Husker Roller Gap Tuning, Safe Shutdown & E-Stop).
  - Fault scenarios (Excessive Broken Rice, Whitener Overload & High Amps).
- **3D Quiz & Printable Maintenance Checklist**
  - Mixed 3D click-to-identify questions + practical MCQ checks with local score tracking.
  - Daily pre-start & weekly maintenance checklists saved locally (`localStorage`).
- **100% Offline & White-Label**
  - Zero external CDN/font/API calls at runtime. Works offline on rural mill floors via PWA service worker or standalone **Android APK** built with Capacitor.

## Quick Start (Web)

```bash
npm install
npx vitest run      # Run simulation unit tests
npm run dev         # Start local dev server
npm run build       # Production build (dist/)
```

## Build Android APK (Capacitor)

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The installable APK is generated at:
`android/app/build/outputs/apk/debug/app-debug.apk`

Every push to `main` also triggers `.github/workflows/build-apk.yml` to test and build the APK automatically.
