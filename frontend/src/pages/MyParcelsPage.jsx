import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancellingId, setCancellingId] = useState(null);

  const { customer, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get('/parcels/my');
        setParcels(response.data.data || []);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [logout, navigate]);

  const handleCancel = async (parcelId) => {
    setCancellingId(parcelId);
    setError('');

    try {
      const response = await api.patch(`/parcels/${parcelId}/cancel`);
      const updatedParcel = response.data.data;

      setParcels((prev) =>
        prev.map((parcel) => (parcel._id === parcelId ? updatedParcel : parcel))
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Unable to cancel parcel.');
    } finally {
      setCancellingId(null);
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div style={{ maxWidth: '720px', margin: '40px auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>My Parcels</h2>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span>{customer?.name}</span>
          <Link to="/book">Book Parcel</Link>
          <button type="button" onClick={logout}>Logout</button>
        </div>
      </div>

      <div style={{ margin: '16px 0' }}>
        <label htmlFor="statusFilter">Filter by status: </label>
        <select
          id="statusFilter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: '6px' }}
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {loading && <p>Loading your parcels...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && !error && filteredParcels.length === 0 && (
        <p>No parcels found for the selected filter.</p>
      )}

      {!loading &&
        filteredParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            parcel={parcel}
            onCancel={handleCancel}
            cancellingId={cancellingId}
          />
        ))}
    </div>
  );
}
