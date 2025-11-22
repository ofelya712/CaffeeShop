// routes/admin.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// 1. Ավելացնել նոր մենյուի կետ (CREATE)
router.post('/menu', async (req, res) => {
    // Հեռացված է image_url-ը
    const { name, category, price, description } = req.body; 
    if (!name || !category || !price) {
        return res.status(400).json({ error: 'Անունը, կատեգորիան և գինը պարտադիր են:' });
    }
    try {
        const [result] = await db.query(
            // Հեռացված է image_url-ը SQL հարցումից
            'INSERT INTO menu (name, category, price, description) VALUES (?, ?, ?, ?)', 
            [name, category, price, description || '']
        );
        res.status(201).json({ id: result.insertId, message: 'Մենյուի կետը հաջողությամբ ավելացվել է։' });
    } catch (err) {
        res.status(500).json({ error: 'Սխալ մենյուի կետ ավելացնելիս։' });
    }
});

// 2. Փոփոխել մենյուի կետ (UPDATE)
router.put('/menu/:id', async (req, res) => {
    const { id } = req.params;
    // Հեռացված է image_url-ը
    const { name, category, price, description } = req.body;
    if (!name || !category || !price) {
        return res.status(400).json({ error: 'Անունը, կատեգորիան և գինը պարտադիր են:' });
    }
    try {
        const [result] = await db.query(
            // Հեռացված է image_url = ?
            'UPDATE menu SET name = ?, category = ?, price = ?, description = ? WHERE id = ?',
            [name, category, price, description || '', id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Մենյուի կետը չի գտնվել:' });
        }
        res.json({ message: 'Մենյուի կետը հաջողությամբ թարմացվել է։' });
    } catch (err) {
        res.status(500).json({ error: 'Սխալ մենյուի կետը թարմացնելիս։' });
    }
});

// 3. Ջնջել մենյուի կետ (DELETE)
router.delete('/menu/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM menu WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Մենյուի կետը չի գտնվել:' });
        }
        res.json({ message: 'Մենյուի կետը հաջողությամբ ջնջվել է։' });
    } catch (err) {
        res.status(500).json({ error: 'Սխալ մենյուի կետը ջնջելիս։' });
    }
});

module.exports = router;