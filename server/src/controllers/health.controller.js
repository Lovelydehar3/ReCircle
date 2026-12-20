const mongoose = require('mongoose');

function getHealth(_req, res) {
  res.status(200).json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
}

module.exports = { getHealth };
