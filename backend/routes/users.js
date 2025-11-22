// routes/users.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');

// POST register (/api/users/register)
router.post('/register', async (req, res) => {
    // Ձեր client-ը ուղարկում է first_name, last_name, իսկ բազան ընդունում է name, surname
    const { first_name, last_name, email, password, phone_number, address } = req.body;
    
    try {
        // Ստուգում՝ արդյոք էլ. փոստն արդեն գրանցված է
        const [existingUser] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(409).json({ error: 'Օգտատերն արդեն գրանցված է այս էլ. փոստով' });
        }

        const hash = await bcrypt.hash(password, 10);
        
        // Տվյալները ներմուծում ենք ճիշտ սյունակներում
        const [result] = await db.query(
            'INSERT INTO users (name, surname, email, password, phone_number, address, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [first_name, last_name, email, hash, phone_number, address || null, 'user'] // role-ը նշում ենք 'user'
        );
        res.json({ id: result.insertId, message: 'Հաճախորդը գրանցվել է' });
    } catch (err) {
        console.error("Գրանցման սխալ:", err); 
        res.status(500).json({ error: 'Գրանցման սխալ, փորձեք նորից' });
    }
});


router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) return res.status(401).json({ error: 'Սխալ էլ. փոստ' });

        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ error: 'Սխալ գաղտնաբառ' });

        // Վերադարձնում ենք օգտատիրոջ տվյալները, ներառյալ role-ը
        res.json({ 
            id: user.id, 
            name: user.name,
            surname: user.surname,
            email: user.email,
            phone_number: user.phone_number,
            role: user.role // <--- Ավելացվել է role-ը
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;