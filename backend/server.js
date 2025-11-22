// backend/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// CORS – շատ կարևոր է ճիշտ սահմանել (S3-ից front-end-ը կանչում է)
app.use(cors({
    origin: [
        'http://localhost:3000',                    // local development
        'https://aroma-frontend-2025.s3-website.eu-central-1.amazonaws.com', // S3 endpoint (քո bucket-ը)
        'https://yourdomain.am',                    // քո դոմենը (եթե արդեն ունես)
        'https://www.yourdomain.am'
    ],
    credentials: true
}));

// JSON body parser
app.use(express.json());

// Բոլոր API route-ները
app.use('/api/menu', require('./routes/menu'));
app.use('/api/users', require('./routes/users'));
app.use('/api/order', require('./routes/order'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/admin', require('./routes/admin'));

// Health check (շատ օգտակար է EC2-ում ստուգելու համար)
app.get('/health', (req, res) => {
    res.json({ status: 'OK', time: new Date().toISOString() });
});

// 404 բոլոր մնացած route-ների համար (օգտակար է debug-ի համար)
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Global error handler (որպեսզի server-ը չընկնի)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`API server running on http://0.0.0.0:${PORT}`);
    console.log(`Health check: http://your-ec2-ip:${PORT}/health`);
});