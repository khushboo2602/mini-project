require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const axios = require('axios');

const app = express();

app.use(cors());
app.use(express.json());

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'expense_tracker',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// AI Service URL config
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'backend_api' });
});

// Transactions API points
app.get('/api/transactions', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT t.id, t.amount, t.description, t.transaction_date, t.predicted_category as category, c.name as assigned_category 
            FROM Transactions t
            LEFT JOIN Categories c ON t.category_id = c.id
            ORDER BY t.transaction_date DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/transactions', async (req, res) => {
    try {
        const { user_id = 1, amount, description, transaction_date } = req.body;
        
        // 1. Ask Python AI Service to categorize it
        let predicted_category = 'Other';
        try {
            const aiResponse = await axios.post(`${AI_SERVICE_URL}/categorize`, { description });
            predicted_category = aiResponse.data.predicted_category;
        } catch (err) {
            console.error('AI Service error:', err.message);
        }

        // 2. Resolve Category ID from DB
        let category_id = null;
        const [catRows] = await pool.execute('SELECT id FROM Categories WHERE name = ?', [predicted_category]);
        if (catRows.length > 0) category_id = catRows[0].id;
        
        // 3. Save to database
        const [result] = await pool.execute(
            'INSERT INTO Transactions (user_id, category_id, amount, description, transaction_date, predicted_category) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, category_id, amount, description, transaction_date, predicted_category]
        );
        
        res.status(201).json({ 
            message: 'Transaction saved', 
            id: result.insertId,
            predicted_category 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

app.delete('/api/transactions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.execute('DELETE FROM Transactions WHERE id = ?', [id]);
        res.json({ message: 'Transaction deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Categories API
app.get('/api/categories', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Categories');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Analytics/Dashboard API
app.get('/api/summary', async (req, res) => {
    try {
        // Get total spending by category for current month
        const [spendingRows] = await pool.query(`
            SELECT c.name as category, SUM(t.amount) as total
            FROM Transactions t
            JOIN Categories c ON t.category_id = c.id
            WHERE MONTH(t.transaction_date) = MONTH(CURRENT_DATE())
            AND YEAR(t.transaction_date) = YEAR(CURRENT_DATE())
            GROUP BY c.name
        `);
        
        // Get AI Prediction for next month
        let predictionData = { predicted_next_month_total: 0 };
        try {
            const predictResponse = await axios.post(`${AI_SERVICE_URL}/predict`, {});
            predictionData = predictResponse.data;
        } catch (err) {
            console.error('Prediction error:', err.message);
        }

        res.json({
            spending_by_category: spendingRows,
            prediction: predictionData
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});
