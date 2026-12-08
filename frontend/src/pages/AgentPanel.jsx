import { useEffect, useState } from 'react';
import api from '../api/axios';

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

export default function AgentPanel() {
  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');

      try {
        const [hubsRes, parcelsRes] = await Promise.all([
          api.get('/hubs'),
          api.get('/parcels'),
        ]);
        setHubs(hubsRes.data.data || []);
        setParcels(parcelsRes.data.data || []);
      } catch {
        setError('Unable to load agent data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleToggleHub = async (hubId) => {
    setBusyId(hubId);
    setError('');

    try {
      const response = await api.patch(`/hubs/${hubId}`);
      const updatedHub = response.data.data;
      setHubs((prev) => prev.map((h) => (h._id === hubId ? updatedHub : h)));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update hub status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAdvanceStatus = async (parcelId, nextStatus) => {
    setBusyId(parcelId);
    setError('');

    try {
      const response = await api.patch(`/parcels/${parcelId}/status`, {
        status: nextStatus,
      });
      const updatedParcel = response.data.data;
      setParcels((prev) =>
        prev.map((p) => (p._id === parcelId ? { ...p, status: updatedParcel.status } : p))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update parcel status.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto' }}>
      <h2>Agent Panel</h2>

      {loading && <p>Loading agent tools...</p>}
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      {!loading && (
        <>
          <section style={{ marginTop: '20px' }}>
            <h3>Hubs (Toggle Operational Status)</h3>
            {hubs.map((hub) => (
              <div
                key={hub._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  marginBottom: '10px',
                }}
              >
                <div>
                  <strong>{hub.name}</strong> ({hub.city} - {hub.pincode})
                  <div style={{ fontSize: '13px', color: hub.isOperational ? '#16a34a' : '#dc2626' }}>
                    {hub.isOperational ? 'Operational' : 'Non-operational'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleHub(hub._id)}
                  disabled={busyId === hub._id}
                >
                  {busyId === hub._id ? 'Updating...' : 'Toggle Status'}
                </button>
              </div>
            ))}
          </section>

          <section style={{ marginTop: '28px' }}>
            <h3>Parcel Status Updates</h3>
            {parcels.length === 0 && <p>No parcels found.</p>}
            {parcels.map((parcel) => {
              const nextStatus = NEXT_STATUS[parcel.status];
              return (
                <div
                  key={parcel._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    marginBottom: '10px',
                  }}
                >
                  <div>
                    <strong>{parcel.trackingId}</strong> → {parcel.destinationCity}
                    <div style={{ fontSize: '13px', color: '#475569' }}>
                      Status: <strong>{parcel.status}</strong> | {parcel.weightKg} kg ({parcel.serviceType})
                    </div>
                  </div>

                  {nextStatus ? (
                    <button
                      type="button"
                      onClick={() => handleAdvanceStatus(parcel._id, nextStatus)}
                      disabled={busyId === parcel._id}
                    >
                      {busyId === parcel._id ? 'Updating...' : `Move to ${nextStatus}`}
                    </button>
                  ) : (
                    <span style={{ fontSize: '13px', color: '#64748b' }}>Final status</span>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
