export default function ParcelCard({ parcel, onCancel, cancellingId }) {
  const hubLabel = parcel.originHubId
    ? `${parcel.originHubId.name} (${parcel.originHubId.city})`
    : 'N/A';

  return (
    <div
      style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '12px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>Tracking ID: {parcel.trackingId}</strong>
        <span style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>{parcel.status}</span>
      </div>

      <p style={{ margin: '8px 0 4px' }}>Origin Hub: {hubLabel}</p>
      <p style={{ margin: '4px 0' }}>Destination: {parcel.destinationCity}</p>
      <p style={{ margin: '4px 0' }}>
        Weight: {parcel.weightKg} kg | Service: {parcel.serviceType} | Charge: ₹{parcel.charge}
      </p>

      {parcel.status === 'booked' && (
        <button
          type="button"
          onClick={() => onCancel(parcel._id)}
          disabled={cancellingId === parcel._id}
          style={{ marginTop: '8px', padding: '6px 12px' }}
        >
          {cancellingId === parcel._id ? 'Cancelling...' : 'Cancel Parcel'}
        </button>
      )}
    </div>
  );
}
