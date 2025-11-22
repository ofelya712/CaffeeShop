// routes/reservations.js — ՆՈՐ ՏԱՐԲԵՐԱԿ (ԿՈՆՖԼԻԿՏԻ ՍՏՈՒԳՈՒՄՈՎ)
const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', async (req, res) => {
    const { 
        user_id, 
        reservation_name, 
        phone_number, 
        number_of_people, 
        date_time,
        table_number 
    } = req.body;

    // Պարտադիր դաշտեր
    if (!user_id || !reservation_name || !number_of_people || !date_time || !table_number) {
        return res.status(400).json({ error: 'Բոլոր դաշտերը պարտադիր են։' });
    }

    try {
        // Քայլ 1: Ստուգում ենք՝ արդյոք այդ սեղանը արդեն զբաղված է այդ ժամին
        const [existing] = await db.query(
            `SELECT id FROM reservations 
             WHERE table_number = ? 
               AND date_time = ? 
               AND id != ?`,  // եթե խմբագրում ենք, բացառում ենք ընթացիկ ամրագրումը
            [table_number, date_time, 0] // 0-ն անտեսվում է
        );

        if (existing.length > 0) {
            return res.status(409).json({ 
                error: `Այդ սեղանը (${table_number}) արդեն զբաղված է ${date_time}-ին։ Խնդրում ենք ընտրել այլ ժամ կամ սեղան։` 
            });
        }

        // Քայլ 2: Գրանցում ենք ամրագրումը
        const [result] = await db.query(
            'INSERT INTO reservations (user_id, reservation_name, phone_number, number_of_people, date_time, table_number) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, reservation_name, phone_number || null, number_of_people, date_time, table_number]
        );
        
        res.status(201).json({ 
            message: 'Ամրագրումը հաջողությամբ կատարվեց։' 
        });

    } catch (err) {
        console.error("Reservation error:", err);
        res.status(500).json({ error: 'Սերվերի սխալ։' });
    }
});

module.exports = router;