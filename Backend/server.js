const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./Config/db');

dotenv.config();
const app = express();
connectDB();

app.use(cors({ origin: 'http://localhost:5173' })); // React dev server
app.use(express.json())

//Routes
app.use('/api/tasks', require('./Routes/TaskRoute'))




const PORT = process.env.PORT
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});  