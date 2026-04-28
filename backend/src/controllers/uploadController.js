import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function conUploadNikkiImage (req, res, next) {
    try {
        const image_url = `${process.env.BASE_URL}/uploads/images/nikki/${req.file.filename}`; // Multer attaches the file info to req.file after saving.

        console.log('Image sucessfully uploaded')
        res.status(201).json({
            success: true,
            message: 'Image sucessfully uploaded',
            data: image_url
        });
    } catch (err) {
        next(err);
    }
}

// For preventing orphan image
export async function deleteNikkiImage(req, res, next) {
    try {
        const { filename } = req.params;
        const filePath = path.join(__dirname, `../../uploads/images/nikki/${filename}`);
        await fs.unlink(filePath);
        res.json({ success: true, message: 'Image deleted' });
    } catch (err) {
        next(err);
    }
}
