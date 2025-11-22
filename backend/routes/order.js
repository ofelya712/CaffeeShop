// routes/order.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// POST create order (/api/order)
router.post('/', async (req, res) => {
    // Ընդունում ենք customer_id, items, և delivery_address
    const { customer_id, items, delivery_address } = req.body; 

    if (!customer_id || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Customer ID-ն և items զանգվածը անհրաժեշտ են:' });
    }
    
    try {
        await db.query('START TRANSACTION');

        const order_date = new Date().toISOString().slice(0, 19).replace('T', ' ');

        for (const item of items) {
            
            // Բերում ենք ապրանքի տվյալները menu աղյուսակից
            const [menuItem] = await db.query(
                'SELECT name, category, price FROM menu WHERE id = ?',
                [item.id] 
            );

            if (menuItem.length === 0) {
                await db.query('ROLLBACK');
                return res.status(404).json({ error: `Մենյուի ապրանքը ID ${item.id} չի գտնվել։` }); 
            }

            const { name, category, price } = menuItem[0];

            await db.query(
                // Օգտագործում ենք 'address' սյունակը (ինչպես Դուք հաստատեցիք)
                'INSERT INTO orders (user_id, order_date, name, category, price, quantity, address) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [customer_id, order_date, name, category, price, item.quantity, delivery_address] 
            );
        }

        await db.query('COMMIT'); 

        res.json({ 
            user_id: customer_id, 
            message: `Պատվերը հաջողությամբ գրանցվել է: ${items.length} ապրանք։` 
        });

    } catch (err) {
        await db.query('ROLLBACK');
        console.error('Պատվերի սխալ:', err);
        res.status(500).json({ error: 'Պատվերը ձևակերպելիս տեղի է ունեցել սխալ։', details: err.message });
    }
});

module.exports = router;