const EventEmitter = require('events');

class ParcelEmitter extends EventEmitter {}

// Export a single shared EventEmitter instance
module.exports = new ParcelEmitter();
