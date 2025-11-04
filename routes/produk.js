const express = require('express');
const router = express.Router();
const pool = require('../config/db');
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT p.id, p.kode, p.nama, p.harga, s.qty as stok FROM produk p LEFT JOIN stok s ON s.produk_id = p.id ORDER BY p.nama ASC`);
    res.render('produk/index', { title: 'Data Produk', produk: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send('Terjadi kesalahan');
  }
});
module.exports = router;