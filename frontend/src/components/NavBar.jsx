import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();

  if (!token) {
    return null;
  }

  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 20px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        marginBottom: '24px',
        borderRadius: '8px',
      }}
    >
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <strong style={{ color: '#0f172a' }}>SwiftParcel</strong>
        {role === 'customer' && (
          <>
            <Link to="/book">Book Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}
        {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
        {role === 'admin' && <Link to="/admin">Admin Panel</Link>}
      </div>

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <span style={{ fontSize: '14px' }}>
          {customer?.name} ({role})
        </span>
        <button type="button" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
