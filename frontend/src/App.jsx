import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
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

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
