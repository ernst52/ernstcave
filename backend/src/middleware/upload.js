import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nikkiImgStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../uploads/images/nikki'))
    },
    filename: (req, file, cb) => {
        console.log(file)
        cb(null, `${Date.now()}-${file.originalname}`); // null is just err placeholder cb(error, result)
    }
})

export const uploadNikkiImage = multer({storage: nikkiImgStorage})
