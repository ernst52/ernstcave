import fs from 'fs/promises'; // It's for read/write files
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

//For __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function getNikkis(req, res) {
    try {
        console.log(__dirname)
        const data = await fs.readFile(join(__dirname, '../../../content/nikki.json'), 'utf8'); // fs is now reading the file
        // __dirname makes it always work relative to the file itself, no matter where you run node. So no random “file not found” errors if your working directory changes.
        const nikkis = JSON.parse(data).entries;
        
        res.json(nikkis);
        console.log('Nikkis loaded')
       
    } catch (err) {
        console.error(err);
        res.status(500).send('NIKKI NOT FOUND LOL')
    }
};