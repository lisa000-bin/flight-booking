const { verifyAccessToken } = require('../utils/jwt');
const redis = require('../config/redis');

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: { message: 'Токен не предоставлен' } });
    }
    const token = header.split(' ')[1];

    const isBlacklisted = await redis.get(`blacklist:${token}`);
    if (isBlacklisted) {
      return res.status(401).json({ success: false, error: { message: 'Токен отозван' } });
    }

    req.user = verifyAccessToken(token);
    next();
  } catch (e) {
    return res.status(401).json({ success: false, error: { message: 'Невалидный токен' } });
  }
};