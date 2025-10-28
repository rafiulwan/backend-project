const mongoose = require('mongoose');

const LaporanSchema = new mongoose.Schema({
  nama: { type: String, required: true },
  isi: { type: String, required: true },
  waktu: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Laporan', LaporanSchema);
