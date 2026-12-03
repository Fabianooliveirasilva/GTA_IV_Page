const config = require('./scripts/lighthouse/config.cjs');

module.exports = config({ preset: 'desktop', performance: 0.95, transfer: 750_000 });
