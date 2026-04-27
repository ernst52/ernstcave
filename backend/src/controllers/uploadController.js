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
