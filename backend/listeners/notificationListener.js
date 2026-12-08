const parcelEvents = require('../events/parcelEvents');

/**
 * Simulate an asynchronous SMS notification taking 2 seconds.
 * Errors are caught and logged so background work never crashes the server.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} - Sending SMS for ${trackingId} to ${customerEmail} (destination: ${destinationCity})`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} - SMS sent for ${trackingId}`
    );
  } catch (error) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} - ${error.message}`);
  }
});
