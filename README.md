# SwiftParcel Courier Booking & Tracking System

An academic practical project for booking, managing, and tracking courier parcels.

## Technology Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Authentication:** JWT (`jsonwebtoken`) + `bcryptjs`
- **Caching:** `node-cache`
- **Background Processing:** Node.js `EventEmitter`

## Project Structure

```text
swiftparcel/
├── backend/            # Node.js + Express backend
│   ├── .env.example    # Environment variable template
│   └── package.json    # Backend dependencies and scripts
├── frontend/           # React + Vite frontend
│   └── package.json    # Frontend dependencies and Vite scripts
├── .gitignore          # Root Git ignore rules
└── README.md           # Project documentation
```

## Setup Instructions

### 1. Prerequisites

- Node.js (v18+ recommended)
- npm
- MongoDB (local instance or MongoDB Atlas connection string)

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` based on `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/swiftparcel
JWT_SECRET=your_jwt_secret_key
```

Run the backend server:

- Development mode (with `nodemon`):
  ```bash
  npm run dev
  ```
- Production mode:
  ```bash
  npm start
  ```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Run the frontend development server:

```bash
npm run dev
```

Build the frontend for production:

```bash
npm run build
```
