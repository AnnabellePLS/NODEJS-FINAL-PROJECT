require('dotenv').config(); // MUST be the very first line
const express = require('express');
const mongoose = require('mongoose');
const app = express();

// Middleware
app.use(express.json());
app.use(express.static('public'));

// 1. Connect to MongoDB using the Secret URI from your .env file
const dbURI = process.env.MONGO_URI;

mongoose.connect(dbURI)
  .then(() => console.log('✅ Initial connection successful!'))
  .catch(err => console.error('Initial connection error:', err));

// Database connection monitoring
const db = mongoose.connection;
db.on('error', (err) => console.error('MongoDB connection error:', err));
db.once('open', () => {
  console.log('Successfully Connected to MongoDB Database');
});

// 2. Define Database Schema
const itemSchema = new mongoose.Schema({ name: String });
const Item = mongoose.model('Item', itemSchema);

// 3. GET all items
app.get('/items', async (req, res) => {
    try {
        const items = await Item.find();
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. ADD an item
app.post('/add', async (req, res) => {
    try {
        const newItem = new Item({ name: req.body.name });
        await newItem.save();
        res.status(201).json(newItem);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 5. EDIT an item
app.put('/edit/:id', async (req, res) => {
    try {
        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id, 
            { name: req.body.name }, 
            { new: true }
        );
        res.json(updatedItem);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 6. DELETE an item
app.delete('/delete/:id', async (req, res) => {
    try {
        await Item.findByIdAndDelete(req.params.id);
        res.status(204).send();
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Start Server
app.listen(3000, () => {
    console.log('Server running on localhost:3000');
});