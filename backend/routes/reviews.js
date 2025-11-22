// routes/reviews.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// POST — ավելացնել մեկնաբանություն
router.post('/', async (req, res) => {
    const { customer_id, product_id, rating, comment } = req.body;
    try {
        await db.query(
            'INSERT INTO reviews (user_id, menu_item_id, rating, comment) VALUES (?, ?, ?, ?)',
            [customer_id, product_id, rating, comment]
        );
        res.json({ message: 'Կարծիքը ավելացվել է' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Սխալ' });
    }
});

// GET — բոլոր մեկնաբանությունները ըստ product_id-ի
router.get('/product/:id', async (req, res) => {
    const productId = req.params.id;
    try {
        const [rows] = await db.query(`
            SELECT r.*, u.name AS user_name 
            FROM reviews r 
            LEFT JOIN users u ON r.user_id = u.id 
            WHERE r.menu_item_id = ? 
            ORDER BY r.created_at DESC
        `, [productId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Սխալ' });
    }
});

module.exports = router;