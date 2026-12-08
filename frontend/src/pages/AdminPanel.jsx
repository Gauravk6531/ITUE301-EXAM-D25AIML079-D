import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminPanel() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const response = await api.get('/admin/overview');
        setOverview(response.data.data);
      } catch {
        setError('Unable to load admin overview.');
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto' }}>
      <h2>Admin Panel</h2>

      {loading && <p>Loading overview...</p>}
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      {overview && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '16px' }}>
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Users</div>
            <strong style={{ fontSize: '24px' }}>{overview.totalCustomers}</strong>
          </div>
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Hubs</div>
            <strong style={{ fontSize: '24px' }}>{overview.totalHubs}</strong>
          </div>
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Parcels</div>
            <strong style={{ fontSize: '24px' }}>{overview.totalParcels}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
