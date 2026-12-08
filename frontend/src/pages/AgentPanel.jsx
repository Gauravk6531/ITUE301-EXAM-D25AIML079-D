import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { customer, logout } = useAuth();

  return (
    <div style={{ maxWidth: '640px', margin: '40px auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Agent Panel</h2>
        <button type="button" onClick={logout}>Logout</button>
      </div>

      <p>Signed in as {customer?.name} ({customer?.role})</p>

      <div style={{ border: '1px dashed #aaa', padding: '16px', marginTop: '16px', borderRadius: '8px' }}>
        <h3>Parcel Status Updates</h3>
        <p>Placeholder for updating parcel delivery status (booked → in-transit → out-for-delivery → delivered).</p>
      </div>
    </div>
  );
}
