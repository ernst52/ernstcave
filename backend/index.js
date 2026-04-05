import express from 'express'; // These niggas are important! For easy routing!
import dotenv from 'dotenv'; // For .env

import nikkiRouter from './src/routes/nikkiRoute.js' // It literally said it, from route so you don't have to spam app.get, app.post here

/* Exmaple if we didn't use route
app.get('/', (req, res) =>{
    console.log("Hey bro")
    
    res.send("Sup bro")
})
*/

dotenv.config(); // Loads env file into process.env
const app = express(); // Using express

app.use(express.json()); // For turning fetched json into readable chunks used to be const bodyParser = require('body-parser'); but that's ancient

app.use('/api/nikki', nikkiRouter); // Calling in route

const PORT = process.env.PORT; // Picking up PORT from .env
app.listen(PORT, () => console.log(`Sever running on port: http://localhost:${PORT}`));