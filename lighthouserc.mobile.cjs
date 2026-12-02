const config = require('./scripts/lighthouse/config.cjs');

module.exports = config({ performance: 0.9, transfer: 450_000 });
