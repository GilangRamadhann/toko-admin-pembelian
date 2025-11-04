const express = require('express');
const router = express.Router();
const pool = require('../config/db');
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT b.id, b.qty, b.total, b.status, b.created_at, p.nama as nama_produk, p.kode as kode_produk FROM pembelian b JOIN produk p ON p.id = b.produk_id ORDER BY b.created_at DESC`);
    res.render('pembelian/index', { title: 'Data Pembelian', pembelian: rows, message: null });
  } catch (err) { console.error(err); res.status(500).send('Terjadi kesalahan'); }
});
router.get('/new', async (req, res) => {
  try {
    const [produk] = await pool.query('SELECT p.id, p.nama, p.kode FROM produk p ORDER BY p.nama ASC');
    res.render('pembelian/form', { title: 'Input Pembelian', produk, error: null });
  } catch (err) { console.error(err); res.status(500).send('Terjadi kesalahan'); }
});
router.post('/', async (req, res) => {
  const { produk_id, qty } = req.body;
  if (!produk_id || !qty || isNaN(qty) || qty <= 0) return res.status(400).send('Data tidak valid');
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [produkRows] = await conn.query('SELECT harga FROM produk WHERE id = ?', [produk_id]);
    if (produkRows.length === 0) { await conn.rollback(); return res.status(400).send('Produk tidak ditemukan'); }
    const harga = parseFloat(produkRows[0].harga);
    const [stokRows] = await conn.query('SELECT qty FROM stok WHERE produk_id = ? FOR UPDATE', [produk_id]);
    if (stokRows.length === 0) { await conn.rollback(); return res.status(400).send('Stok produk tidak ditemukan'); }
    const stokSekarang = stokRows[0].qty;
    const qtyInt = parseInt(qty, 10);
    if (qtyInt > stokSekarang) { await conn.rollback(); return res.send('Stok tidak mencukupi'); }
    const total = harga * qtyInt;
    await conn.query(`INSERT INTO pembelian (produk_id, qty, total, status, created_at) VALUES (?, ?, ?, 'SUKSES', NOW())`, [produk_id, qtyInt, total]);
    await conn.query('UPDATE stok SET qty = qty - ? WHERE produk_id = ?', [qtyInt, produk_id]);
    await conn.commit();
    res.redirect('/pembelian');
  } catch (err) { console.error(err); await conn.rollback(); res.status(500).send('Terjadi kesalahan saat simpan'); } finally { conn.release(); }
});
router.post('/:id/cancel', async (req, res) => {
  const { id } = req.params;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query(`SELECT produk_id, qty, status FROM pembelian WHERE id = ? FOR UPDATE`, [id]);
    if (rows.length === 0) { await conn.rollback(); return res.status(404).send('Data pembelian tidak ditemukan'); }
    const pembelian = rows[0];
    if (pembelian.status === 'DIBATALKAN') { await conn.rollback(); return res.send('Pembelian sudah dibatalkan sebelumnya'); }
    await conn.query('UPDATE pembelian SET status = "DIBATALKAN" WHERE id = ?', [id]);
    await conn.query('UPDATE stok SET qty = qty + ? WHERE produk_id = ?', [pembelian.qty, pembelian.produk_id]);
    await conn.commit();
    res.redirect('/pembelian');
  } catch (err) { console.error(err); await conn.rollback(); res.status(500).send('Gagal membatalkan pembelian'); } finally { conn.release(); }
});
module.exports = router;