require('dotenv').config(); // 1. Load environment variables (MUST BE AT TOP)
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']); // Optional: Helps resolve MongoDB Atlas addresses

const express = require('express');
const mongoose = require('mongoose'); // 2. Require Mongoose
const app = express();

// Middlewares
app.use(express.json()); 
app.use(express.static('public'));

// 3. Connect to MongoDB
const dbURI = process.env.MONGO_URI; 
mongoose.connect(dbURI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Connection error:', err));

// 4. Define Database Schema (Replaces the temporary array)
const itemSchema = new mongoose.Schema({ name: String });
const Item = mongoose.model('Item', itemSchema);

// 5. Routes (Updated to use Database instead of Array)

// READ
app.get('/items', async (req, res) => {
    const items = await Item.find();
    res.json(items);
});

// ADD
app.post('/add', async (req, res) => {
    const newItem = new Item({ name: req.body.name });
    await newItem.save();
    res.status(201).json(newItem);
});

// EDIT
app.put('/edit/:id', async (req, res) => {
    // MongoDB uses findByIdAndUpdate with the string ID
    const updatedItem = await Item.findByIdAndUpdate(
        req.params.id, 
        { name: req.body.name }, 
        { new: true }
    );
    res.json(updatedItem);
});

// DELETE
app.delete('/delete/:id', async (req, res) => {
    await Item.findByIdAndDelete(req.params.id);
    res.status(204).send();
});

// Start Server
app.listen(3000, () => {
    console.log('Server running on localhost:3000');
});