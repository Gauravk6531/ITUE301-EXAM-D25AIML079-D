const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#64748b',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  originHub,
  onCancel,
  isCancelling = false,
}) {
  const badgeColor = STATUS_COLORS[status] || '#64748b';
  const hubLabel = originHub ? `${originHub.name} (${originHub.city})` : null;

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '12px',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <strong>{trackingId}</strong>
          {serviceType === 'express' && (
            <span
              style={{
                backgroundColor: '#fef3c7',
                color: '#b45309',
                fontSize: '11px',
                fontWeight: '700',
                padding: '2px 8px',
                borderRadius: '999px',
              }}
            >
              EXPRESS
            </span>
          )}
        </div>

        <span
          style={{
            backgroundColor: badgeColor,
            color: '#ffffff',
            fontSize: '12px',
            fontWeight: '600',
            padding: '4px 10px',
            borderRadius: '999px',
            textTransform: 'capitalize',
          }}
        >
          {status}
        </span>
      </div>

      {hubLabel && <p style={{ margin: '8px 0 4px' }}>Origin Hub: {hubLabel}</p>}
      <p style={{ margin: '4px 0' }}>Destination: {destinationCity}</p>
      <p style={{ margin: '4px 0' }}>
        Weight: {weightKg} kg | Service: {serviceType} | Charge: ₹{charge}
      </p>

      {status === 'booked' && (
        <button
          type="button"
          onClick={() => onCancel(trackingId)}
          disabled={isCancelling}
          style={{ marginTop: '8px', backgroundColor: '#dc2626' }}
        >
          {isCancelling ? 'Cancelling...' : 'Cancel'}
        </button>
      )}
    </div>
  );
}
