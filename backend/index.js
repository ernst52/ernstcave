import express from 'express'; // These niggas are important! For easy routing!
import dotenv from 'dotenv'; // For .env
import pool from './src/config/db.js'; // Pool, so every request won't opens a brand new connection
// With this app starts → pool opens 10 connections and keeps them ready
import nikkiRouter from './src/routes/nikkiRoute.js' // It literally said it, from route so you don't have to spam app.get, app.post here

/* Exmaple if we didn't use route
app.get('/', (req, res) =>{
    console.log("Hey bro")
    
    res.send("Sup bro")
})
*/

// Configs
dotenv.config(); // Loads env file into process.env
const app = express(); // Using express

//Main
app.use(express.json()); // For turning fetched json into readable chunks used to be const bodyParser = require('body-parser'); but that's ancient

app.use('/api/nikki', nikkiRouter); // Calling in route

//DB connection test
pool.query('SELECT NOW()', (err, res) => { // SELECT NOW() just returns the current timestamp from Postgres it's the simplest possible query to verify the connection is alive. 
    if (err){
        console.error('DB connection failed:', err);
    } else{
        console.log(`DB connected: ${res.rows[0].now}`)
    }
});

//Port stuff
const PORT = process.env.PORT; // Picking up PORT from .env
app.listen(PORT, () => console.log(`Sever running on port: http://localhost:${PORT}`));