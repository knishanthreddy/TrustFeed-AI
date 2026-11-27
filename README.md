# TrustFeed AI — 3D Truth Engine & Decentralized Social Media Platform

An AI-powered, mobile-first social media and fact-checking platform with an interactive **Three.js 3D Truth Sphere**, multi-source claim verification, digital image forensics with Error Level Analysis (ELA), digital wellbeing tracking, and ethical platform anti-scraping guardrails.

---

## 🌟 Highlights

- **Interactive 3D Truth Sphere (Three.js)**: 3D holographic information network with color-coded nodes (🟢 Supported, 🔴 Contradicted, 🟡 Misleading, 🔵 Unverified) with raycasting inspection, orbital touch controls, and verdict filtering.
- **5 Distinct Visual Atmosphere Themes**:
  - ⚡ **Cyberpunk Neon**: High-contrast obsidian with electric cyan & hot magenta.
  - 🌌 **Midnight Aurora**: Deep indigo with cosmic violet & teal shimmer.
  - 🧬 **Bio-Tech Matrix**: Carbon obsidian with bioluminescent emerald & mint.
  - ☀️ **Solar Flare**: Dark industrial carbon with radiant solar gold & amber.
  - ⚪ **Minimalist Light**: Pristine white canvas with crisp slate typography.
- **AI Fact-Checking Engine**: 5-stage live animated audit pipeline decomposing claims and retrieving evidence across peer-reviewed and authoritative sources with strict anti-hallucination compliance.
- **AI Image Forensic Lab**: Image upload with Error Level Analysis (ELA) compression heatmap simulation, lighting divergence checks, OCR text extraction, and reverse-image search queries (Google Lens, TinEye).
- **Ethical Content Submission & Platform Access Boundaries**: Automatically detects login walls on gated platforms (Instagram, Facebook), upholding platform terms and privacy while offering instant manual caption and screenshot fallbacks.
- **Digital Wellbeing Dashboard**: Live screen-time meter, 7-day usage chart, factual exposure ratio (48 verified vs 6 suspicious), and an interactive **4-4-4-4 Box Breathing** mindful modal.
- **Dual Platform Delivery**:
  - **3D Web Application (`/web`)**: Instant browser access on PC and smartphones over Wi-Fi without needing app store installation.
  - **Mobile React Native Application (`/trustfeed-ai`)**: React Native with Expo SDK 58, TypeScript, Expo Router v3, NativeWind, and Supabase RLS.

---

## 🚀 Quick Start

### ⚡ Deploy to Vercel in 1-Click

This repository is fully configured for zero-setup deployment on **[Vercel](https://vercel.com)** with root and subfolder fallback routing.

1. Go to **[vercel.com/new](https://vercel.com/new)** and import your GitHub repository (`knishanthreddy/TrustFeed-AI`).
2. **Framework Preset**: Vercel will automatically detect **Vite**.
3. **Build & Output Settings**: Pre-configured automatically via `vercel.json`:
   - **Build Command**: `npm --prefix web install && npm --prefix web run build` (or `npm run build`)
   - **Output Directory**: `web/dist`
   - **Install Command**: `npm --prefix web install`
4. Click **Deploy**. Your live 3D web application will be live globally in ~45 seconds!

*(Alternatively, if you set the **Root Directory** setting to `web` during import, `web/vercel.json` will seamlessly handle client-side SPA routing).*

---

### 1. Launch the 3D Web Application Locally
```bash
cd web
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```
- Open in PC Browser: `http://localhost:5173/`
- Open on Smartphone Browser (same Wi-Fi): `http://<YOUR_LOCAL_IP>:5173/`

### 2. Launch the Mobile App (Expo Go)
```bash
cd trustfeed-ai
npm install
npx expo start
```
Scan the terminal QR code using the **Expo Go** app on your Android or iOS device.

### 3. Start the Backend Proxy Server
```bash
cd trustfeed-ai/server
node index.js
```
Runs the secure backend proxy on port `3001` keeping Gemini and Supabase service-role keys safe.

---

## 📁 Repository Structure

```
├── web/                           # 3D Modern Web Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── ThreeDTruthSphere.tsx   # Interactive Three.js 3D Globe & HUD
│   │   │   ├── Header.tsx              # Navigation & Theme Switcher
│   │   │   ├── FeedView.tsx            # Social Feed & Algorithm Modes
│   │   │   ├── VerifyView.tsx          # AI Fact-Checking Module
│   │   │   ├── ImageVerifierView.tsx   # Image Forensics & ELA Heatmap
│   │   │   ├── ContentSubmissionView.tsx # URL & Platform Boundary Gate
│   │   │   ├── WellbeingView.tsx       # Digital Wellbeing & Breather Modal
│   │   │   ├── SettingsView.tsx        # Profile & Theme Atmosphere Cards
│   │   │   ├── BottomNav.tsx           # Mobile Responsive Bottom Navigation
│   │   │   └── PhoneConnectModal.tsx   # Live Mobile QR Code Connector
│   │   ├── themes.ts                   # 5 Visual Theme Definitions
│   │   ├── mockData.ts                 # Sample Posts, Verifications & 3D Nodes
│   │   ├── types.ts                    # TypeScript Definitions
│   │   └── App.tsx                     # Main Web Application Shell
│   ├── package.json
│   └── vite.config.ts
│
├── trustfeed-ai/                  # React Native (Expo) Mobile Application
│   ├── app/                            # Expo Router File-Based Navigation
│   │   ├── (tabs)/                     # Bottom Tabs: Feed, Explore, Verify, Wellbeing, Profile
│   │   ├── content-preview.tsx         # Mobile Content Submission & Preview
│   │   ├── image-verifier.tsx          # Mobile Forensic Lab
│   │   └── fact-check-detail.tsx       # Deep-Dive Audit Certificate
│   ├── lib/                            # Gemini & Gemini Vision Adapters
│   ├── server/                         # Secure Backend Proxy (Port 3001)
│   ├── supabase/                       # Schema DDL (9 Tables & RLS Policies)
│   └── package.json
│
├── Launch-TrustFeed-Web-3D.bat    # 1-Click Windows Launcher for 3D Web App
├── Launch-TrustFeed-AI.bat        # 1-Click Windows Launcher for Mobile App
└── Build-Standalone-APK.bat       # 1-Click Standalone Android APK Builder
```

---

## 🛡️ License & Ethics

TrustFeed AI strictly adheres to digital privacy boundaries and platform terms of service. It never bypasses password gates or scrapes private user accounts.
