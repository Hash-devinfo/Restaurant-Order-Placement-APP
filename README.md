<div align="center">

# 🍽️ Restaurant Order Placement App

**A full-stack, multi-restaurant food ordering platform with three roles: Customer, Restaurant Manager and Super Admin.**

Real-time order tracking · AI food assistant · Push notifications · Location-based delivery

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-realtime-010101?logo=socket.io&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Google_Gemini-8E75B2?logo=googlegemini&logoColor=white)

</div>

---

## 📖 Table of Contents
- [Overview](#-overview)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Scripts](#-scripts)
- [API Overview](#-api-overview)
- [Security](#-security)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 🌟 Overview

This app connects **customers**, **restaurants** and a **platform admin** in one mobile app.
Customers discover nearby restaurants and order **takeaway or delivery**. Managers run
their restaurant's orders and menu in real time. The Super Admin manages every restaurant,
manager and order on the platform.

The app switches its whole interface by role after login. Each role gets its own screens, navigation and permissions.

---

## ✨ Features

### 👤 Customer
- 🔐 **Passwordless login** with a one-time code (OTP) by SMS or email
- 📍 **Nearby restaurants** sorted by real distance (GPS + Haversine), with delivery radius checks
- 🔎 Search, filters and **favourites**
- 🍔 Rich menus: categories, item options and add-ons, availability
- 🛒 Cart and checkout with **takeaway or delivery**, saved addresses and an auto-filled GPS address
- 💸 Distance-based delivery fee, minimum order and tax
- ⏱️ **Live order tracking**: status and a countdown to "ready by", updated instantly over WebSockets
- 🔔 Push and in-app notifications for every order update
- ⭐ Rate and review orders; browse restaurant reviews
- 🤖 **AI Food Assistant** (Google Gemini): *"something spicy under Rs 1000"* → real dishes from real menus
- 🔁 One-tap **reorder**
- 📢 Offers and announcements, with an opt-out switch
- 📶 Offline banner and automatic retry on poor networks
- 🗑️ In-app account deletion (Play Store compliant)

### 🧑‍🍳 Restaurant Manager
- 📥 New orders arrive **live** with a custom alert sound
- ✅ Accept with a prep time, or reject with a reason; move orders through each stage
- ➕ Add extra time to an order in progress
- ⏰ **Smart reminders**: "due in 5 min" before the deadline and "overdue" after it, plus overdue badges on the order list
- 🍽️ Full **menu editor**: categories, items, photos, options, availability
- 🕒 Opening hours and **"Close for 30 min / 1 h / 2 h"** with automatic reopening
- ⭐ Review notifications and a reviews screen
- 📊 Dashboard with sales and order statistics

### 🛡️ Super Admin
- 🏪 Create and manage **restaurants**: location, services, delivery radius, fees, hours
- 👥 Create and manage **managers**: password reset, deactivate, revoke all sessions
- 📦 View and filter **all orders** across the platform
- 📊 Platform-wide **analytics dashboard**
- 📢 **Broadcasts**: send announcements to all customers, to one restaurant's customers, or to managers, with an audience preview and a daily limit

### ⚙️ Platform
- ⌛ Pending orders **auto-cancel** if no one accepts them in time
- 🔄 Real-time sync with **Socket.io**
- 🧯 Error monitoring with **Sentry** (app + backend)
- 📜 Hosted **privacy policy** page

---

## 📸 Screenshots

> Add your screenshots to `docs/screenshots/` and update the paths below.

| Customer Home | Restaurant | Live Order | AI Assistant |
|:---:|:---:|:---:|:---:|
| <img src="assets/screenshots/home.png" width="200"/> | <img src="assets/screenshots/restaurant.png" width="200"/> | <img src="assets/screenshots/order.png" width="200"/> | <img src="assets/screenshots/assistant.png" width="200"/> |

| Manager Orders | Menu Editor | Admin Dashboard | Broadcasts |
|:---:|:---:|:---:|:---:|
| <img src="assets/screenshots/manager-orders.png" width="200"/> | <img src="assets/screenshots/menu.png" width="200"/> | <img src="assets/screenshots/admin.png" width="200"/> | <img src="assets/screenshots/broadcast.png" width="200"/> |

---

## 🧰 Tech Stack

| Layer | Technologies |
|---|---|
| **Mobile app** | React Native 0.88, Expo SDK 58, Expo Router, TypeScript, NativeWind (Tailwind CSS) |
| **State & data** | React Context (auth, cart), Axios with interceptors, Expo Secure Store |
| **Device features** | expo-location, expo-notifications, expo-image-picker, NetInfo |
| **Backend** | Node.js, Express 5, TypeScript (ESM), Zod validation |
| **Database** | MongoDB Atlas + Mongoose (GeoJSON `2dsphere` indexes) |
| **Real-time** | Socket.io |
| **AI** | Google Gemini (`@google/genai`) with tool calling |
| **Media** | Cloudinary |
| **Messaging** | Twilio (SMS OTP), Nodemailer (email), Expo Push Notifications (FCM) |
| **Monitoring** | Sentry |
| **Security** | JWT (HS256), bcrypt, Helmet, express-rate-limit |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph App["📱 Mobile App (Expo)"]
        C[Customer]
        M[Manager]
        A[Super Admin]
    end

    App -- REST /api --> API[🟢 Express API]
    App <-- WebSocket --> RT[🔄 Socket.io]
    API --- RT

    API --> DB[(🍃 MongoDB Atlas)]
    API --> CL[🖼️ Cloudinary]
    API --> AI[🤖 Gemini]
    API --> SMS[✉️ Twilio / SMTP]
    API --> PUSH[🔔 Expo Push]
    PUSH --> App

    JOBS[⏱️ Background jobs<br/>auto-cancel · order reminders] --> DB
    JOBS --> PUSH
```

**Order lifecycle**

```
pending ──accept──▶ accepted ──▶ preparing ──▶ ready ──▶ out for delivery / picked up ──▶ completed
   │                                  ⏰ reminder 5 min before + 5 min after "ready by"
   └── reject / auto-cancel ──▶ cancelled
```

---

## 📁 Project Structure

```
Restaurant-Order-Placement-APP/
├── src/                          # 📱 Mobile app
│   ├── app/                      # Expo Router screens (file-based routing)
│   │   ├── (auth)/               # Login, staff login, OTP verification
│   │   ├── (onboarding)/         # Complete profile
│   │   ├── (setup)/              # Forced password change for new staff
│   │   ├── (customer)/           # Home, restaurant, cart, checkout, orders, profile…
│   │   ├── (manager)/            # Orders, menu, restaurant, reviews, dashboard
│   │   └── (admin)/              # Restaurants, managers, orders, broadcasts, dashboard
│   ├── components/               # UI by role: customer/, manager/, admin/, menu/, stats/
│   ├── context/                  # AuthContext, CartContext
│   ├── hooks/                    # Push notifications, realtime, reorder
│   ├── lib/                      # API client, sockets, location, notifications, Sentry
│   ├── services/                 # API calls, one file per feature
│   ├── types/                    # Shared TypeScript types
│   ├── utils/                    # Formatting, geo, delivery fee, order helpers
│   └── constants/theme.ts        # Colour palette
│
├── backend/                      # 🟢 REST API + realtime server
│   └── src/
│       ├── server.ts             # Entry point (HTTP + Socket.io + jobs)
│       ├── app.ts                # Express app, middleware, routes
│       ├── config/               # Database connection
│       ├── controllers/          # Request handlers
│       ├── models/               # Mongoose schemas
│       ├── routes/               # Route definitions by area
│       ├── middleware/           # Auth, roles, uploads
│       ├── validators/           # Zod schemas
│       ├── utils/                # Pricing, push, OTP, AI tools, jobs, realtime…
│       ├── pages/                # Privacy policy page
│       └── scripts/              # Seed super admin, maintenance scripts
│
├── assets/                       # Icons, splash, notification sound
├── app.json                      # Expo config
└── eas.json                      # EAS Build profiles
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 20+ and npm
- **Android Studio** (emulator) or a real Android phone
- Accounts: **MongoDB Atlas**, **Cloudinary**, **Twilio** and/or an SMTP mailbox, **Google AI Studio** (Gemini key)

### 1. Clone
```bash
git clone https://github.com/<your-username>/Restaurant-Order-Placement-APP.git
cd Restaurant-Order-Placement-APP
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env        # then fill in your values (see below)
npm run seed:admin          # creates the first Super Admin account
npm run dev                 # starts on http://localhost:5000
```

### 3. Mobile app
```bash
cd ..
npm install
cp .env.example .env        # set EXPO_PUBLIC_API_URL
npx expo run:android        # builds and installs a development build
```

> **Using the Android emulator?** Let it reach your local backend:
> ```bash
> adb reverse tcp:5000 tcp:5000
> ```

### 4. Log in
| Role | How |
|---|---|
| Super Admin | **Staff login** with the email and password from `seed:admin` |
| Manager | Created by the admin; changes password on first login |
| Customer | Phone number or email + one-time code |

---

## 🔑 Environment Variables

> ⚠️ Never commit `.env` files. Use new secrets in production.

### Backend: `backend/.env`

| Variable | Description |
|---|---|
| `PORT` | API port (default `5000`) |
| `NODE_ENV` | `development` / `production` |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random secret, **at least 32 characters** |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `OTP_SECRET` | Secret used to hash one-time codes |
| `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` | First admin account for `seed:admin` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Image uploads |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `MAIL_FROM` | Email sending |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_PHONE_NUMBER` | SMS OTP |
| `GEMINI_API_KEY` / `AI_MODEL` | AI assistant |
| `ASSISTANT_DAILY_LIMIT` | AI questions per customer per day |
| `BROADCAST_DAILY_LIMIT` | Admin broadcasts per day |
| `EXPO_ACCESS_TOKEN` | Expo push notifications |
| `SENTRY_DSN` | Backend error monitoring |
| `API_RATE_LIMIT` / `TRUST_PROXY` | Rate limiting (`TRUST_PROXY=1` behind a host's proxy) |
| `NEAREST_MAX_KM` | Range for "Nearest" restaurants |
| `OTP_*`, `LOGIN_MAX_FAILS`, `LOGIN_LOCK_MINUTES` | OTP and login protection limits |

Generate a strong secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### App: `.env`

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_API_URL` | Backend URL, e.g. `http://localhost:5000/api` |
| `EXPO_PUBLIC_SENTRY_DSN` | App error monitoring |

---

## 📜 Scripts

**App (root)**
| Command | What it does |
|---|---|
| `npm start` | Start the Metro bundler |
| `npm run android` | Build and run on Android |
| `npm run typecheck` | TypeScript check |

**Backend (`/backend`)**
| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` / `npm start` | Compile and run in production |
| `npm run typecheck` | TypeScript check |
| `npm run seed:admin` | Create the Super Admin |
| `npm run sync:indexes` | Sync database indexes |

---

## 🌐 API Overview

| Base route | Purpose |
|---|---|
| `GET /api/health` | Health check |
| `/api/auth` | OTP login, staff login, profile, preferences, sessions |
| `/api/restaurants` | Browse, nearby, details, menus, reviews |
| `/api/orders` | Place, track and reorder orders |
| `/api/manager` | Manager orders, menu, restaurant, reviews, stats |
| `/api/admin` | Restaurants, managers, orders, stats, broadcasts |
| `/api/notifications` | Inbox and push tokens |
| `/api/assistant` | AI food assistant |
| `GET /privacy` | Privacy policy page |

---

## 🔒 Security

- 🔑 **JWT (HS256)** with session revocation: log out of all devices, and instant logout when an account is deactivated
- 🧂 Passwords hashed with **bcrypt**; OTPs hashed with **HMAC** and time-limited
- 🚦 **Rate limiting**, OTP request limits and **login lockout** after repeated failures
- 🪖 **Helmet** security headers
- ✅ Every request body validated with **Zod**
- 🖼️ Upload whitelist (JPEG, PNG, WebP, HEIC)
- 👮 Role-based access on every route (customer / manager / superadmin)

---

## 🗺️ Roadmap
- [ ] Online payments
- [ ] Rider app with live map tracking
- [ ] Promo codes and discounts
- [ ] Dark mode
- [ ] iOS release

---

## 👨‍💻 Author

**Muhammad Hashir (HASH)**
React Native & MERN Stack Developer · Islamabad, Pakistan

[![GitHub](https://img.shields.io/badge/GitHub-your--username-181717?logo=github)](https://github.com/<your-username>)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?logo=linkedin)](https://linkedin.com/in/<your-profile>)
[![Email](https://img.shields.io/badge/Email-hashdev.info%40gmail.com-D14836?logo=gmail&logoColor=white)](mailto:hashdev.info@gmail.com)

---

<div align="center">

⭐ If you like this project, give it a star!

</div>
