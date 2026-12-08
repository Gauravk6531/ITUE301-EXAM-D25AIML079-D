import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Derived during render (not stored in separate state)
  const numericWeight = Number(weightKg);
  const estimatedCharge =
    weightKg !== '' && !Number.isNaN(numericWeight) && numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const response = await api.get('/hubs');
        const hubList = response.data.data || [];
        setHubs(hubList);
        const firstOperational = hubList.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch {
        setError('Unable to load hubs.');
      }
    };

    fetchHubs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingId('');
    setLoading(true);

    try {
      const response = await api.post('/parcels', {
        originHubId,
        destinationCity,
        weightKg: Number(weightKg),
        serviceType,
      });

      setTrackingId(response.data.trackingId);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      setError(err.response?.data?.message || 'Parcel booking failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h2>Book a Parcel</h2>

      {error && <p style={{ color: '#dc2626' }}>{error}</p>}
      {trackingId && (
        <p style={{ color: '#16a34a', fontWeight: 'bold' }}>
          Parcel booked! Tracking ID: {trackingId}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="originHubId">Origin Hub</label>
          <select
            id="originHubId"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            required
            style={{ marginTop: '4px' }}
          >
            <option value="">Select a hub</option>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name} ({hub.city}) {!hub.isOperational ? '- Non-operational' : ''}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="destinationCity">Destination City</label>
          <input
            id="destinationCity"
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            required
            style={{ marginTop: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="weightKg">Weight (kg, 0.1 - 30)</label>
          <input
            id="weightKg"
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
            style={{ marginTop: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="serviceType">Service Type</label>
          <select
            id="serviceType"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            style={{ marginTop: '4px' }}
          >
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </div>

        <p style={{ fontWeight: '600', marginBottom: '16px', color: '#0f172a' }}>
          Estimated charge: ₹{estimatedCharge}
        </p>

        <button type="submit" disabled={loading} style={{ width: '100%' }}>
          {loading ? 'Booking...' : 'Book Parcel'}
        </button>
      </form>
    </div>
  );
}
