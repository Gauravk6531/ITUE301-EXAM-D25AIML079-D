# SwiftParcel Courier Booking & Tracking System

An academic practical project for booking, managing, and tracking courier parcels.

## Technology Stack

- **Frontend:** React + Vite (`react-router-dom`, `axios`)
- **Backend:** Node.js + Express (`CommonJS`)
- **Database:** MongoDB + Mongoose
- **Authentication:** JWT (`jsonwebtoken`) + `bcryptjs`
- **Caching:** `node-cache`
- **Background Processing:** Node.js `EventEmitter`

## Project Structure

```text
swiftparcel/
├── backend/
│   ├── config/
│   │   ├── cache.js                 # Shared node-cache instance (60s TTL)
│   │   └── db.js                    # MongoDB connection helper
│   ├── controllers/
│   │   ├── authController.js        # Register & login handlers
│   │   ├── hubController.js         # Hub listing (cached) & toggle handler
│   │   └── parcelController.js      # Booking, listing, cancel & status handlers
│   ├── events/
│   │   └── parcelEvents.js          # Custom EventEmitter singleton
│   ├── listeners/
│   │   └── notificationListener.js  # Async 2s SMS notification listener
│   ├── middleware/
│   │   ├── authGuard.js             # JWT Bearer verification
│   │   ├── authorize.js             # Role-based access control
│   │   ├── requestLogger.js         # Method, path, status & response time logger
│   │   └── validateParcel.js        # Request body validation before DB calls
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js                      # Idempotent hub seed script
│   └── server.js                    # Express app & middleware pipeline
├── frontend/
│   ├── src/
│   │   ├── api/axios.js             # Axios instance with VITE_API_URL & JWT interceptor
│   │   ├── components/
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx  # Auth state persisted in localStorage
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx       # Lazy-loaded agent view
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_secret
```

Seed the initial hubs (Ahmedabad, Anand, Vadodara):

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend development server:

```bash
npm run dev
```

---

## Measured Performance & Architecture Evidence

### Frontend Lazy Loading Bundle Size (Task 2)

| Build Stage | Main JS Bundle | Lazy Chunk (`AgentPanel`) |
| --- | --- | --- |
| Before lazy loading (`dist/assets/index-BjN3zXLz.js`) | 323.31 kB (gzip: 104.66 kB) | — |
| After lazy loading (`dist/assets/index-C5WAp-No.js`) | 329.84 kB (gzip: 106.61 kB) | `AgentPanel-5YQR6MBT.js` — 0.79 kB (gzip: 0.46 kB) |

`AgentPanel` is split into a separate Vite chunk via `React.lazy` + `Suspense`, so customer users never download agent code unless `/agent` is opened.

### Richardson Maturity Model Level (Task 3)

The SwiftParcel API reaches **Level 2** of the Richardson Maturity Model because it exposes distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`), uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) for operations, and returns semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not include HATEOAS hypermedia links.

### `GET /api/v1/hubs` Cache Response Times (Task 5b)

| Run | Cache MISS (`X-Cache: MISS`) | Cache HIT (`X-Cache: HIT`) |
| --- | --- | --- |
| 1 | 47.61 ms | 4.20 ms |
| 2 | 4.66 ms | 1.68 ms |
| 3 | 4.77 ms | 2.23 ms |
| **Average** | **19.01 ms** | **2.70 ms** |

Cache HITs are ~7x faster on average because `node-cache` serves the hub list directly from Node.js memory without a MongoDB query round-trip.

### Async Event-Driven Notification Log Evidence (Task 5c)

```text
[NOTIFY] start 2026-12-08T08:58:28.158Z - Sending SMS for SP17967203081552248 to c5@swift.test (destination: Mumbai)
POST /api/v1/parcels 201 - 17ms
[NOTIFY] done 2026-12-08T08:58:30.172Z - SMS sent for SP17967203081552248
```

`POST /api/v1/parcels` responds with HTTP `201` in `17ms`, while the 2-second simulated SMS notification completes asynchronously in the background.

### Scaling Analysis (Task 5d)

When running 3 backend instances behind a load balancer, in-memory `node-cache` causes cache inconsistency: invalidating `'hubs:all'` on one instance leaves stale data cached on the other two instances until TTL expiry. Similarly, an in-process `EventEmitter` only triggers listeners inside the instance that handled the request, and pending 2-second tasks are lost if that instance restarts. To keep the service stateless, replace `node-cache` with a shared external cache such as **Redis**, and replace `EventEmitter` with a durable message broker or job queue such as **BullMQ (Redis)** or **RabbitMQ** so any worker can process events reliably.
