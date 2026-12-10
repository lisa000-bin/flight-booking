const Redis = require('ioredis');
const config = require('./index');

let redis;
if (config.nodeEnv === 'test') {
  redis = { get: async () => null, set: async () => 'OK', del: async () => 1, quit: async () => {} };
} else {
  redis = new Redis(config.redis.url, { maxRetriesPerRequest: 1 });
}
module.exports = redis;