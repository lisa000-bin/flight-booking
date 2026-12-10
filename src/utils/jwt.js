const jwt = require('jsonwebtoken');
const config = require('../config');

exports.generateAccessToken = (payload) =>
  jwt.sign(payload, config.jwt.accessSecret, { expiresIn: config.jwt.accessExpires });

exports.generateRefreshToken = (payload) =>
  jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpires });

exports.verifyAccessToken = (token) => jwt.verify(token, config.jwt.accessSecret);
exports.verifyRefreshToken = (token) => jwt.verify(token, config.jwt.refreshSecret);