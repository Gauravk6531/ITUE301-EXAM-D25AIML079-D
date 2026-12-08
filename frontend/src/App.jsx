import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));

function App() {
  return (
    <div style={{ maxWidth: '880px', margin: '0 auto' }}>
      <NavBar />

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/book"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <BookParcelPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-parcels"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <MyParcelsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/parcels" element={<Navigate to="/my-parcels" replace />} />

        <Route
          path="/agent"
          element={
            <ProtectedRoute allowedRoles={['agent']}>
              <Suspense fallback={<p>Loading agent tools…</p>}>
                <AgentPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Suspense fallback={<p>Loading admin panel…</p>}>
                <AdminPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
