import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import HomeContent from '../models/HomeContent.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(process.cwd(), 'public/uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    },
});

const upload = multer({ storage });

router.post('/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        const protocol = req.protocol;
        const host = req.get('host');
        const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
        res.status(200).json({ url: fileUrl });
    } catch (error) {
        res.status(500).json({ message: 'Upload failed', error: error.message });
    }
});

router.get('/content', async (req, res) => {
    try {
        const content = await HomeContent.findOne();
        res.status(200).json(content || null);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching content', error: error.message });
    }
});

router.put('/content', async (req, res) => {
    try {
        let content = await HomeContent.findOne();
        if (content) {
            content.hero = req.body.hero || content.hero;
            content.deals = req.body.deals ?? content.deals;
            content.videos = req.body.videos ?? content.videos;
            content.places = req.body.places ?? content.places;
            content.reviews = req.body.reviews ?? content.reviews;
            await content.save();
        } else {
            content = await HomeContent.create(req.body);
        }
        res.status(200).json(content);
    } catch (error) {
        res.status(500).json({ message: 'Error updating content', error: error.message });
    }
});

router.put('/content/footer', async (req, res) => {
    try {
        let content = await HomeContent.findOne();
        if (content) {
            content.hero = req.body.hero || content.hero;
            content.deals = req.body.deals ?? content.deals;
            content.videos = req.body.videos ?? content.videos;
            content.places = req.body.places ?? content.places;
            content.reviews = req.body.reviews ?? content.reviews;
            content.support = req.body.support ?? content.support;
            await content.save();
        } else {
            content = await HomeContent.create(req.body);
        }
        res.status(200).json(content);
    } catch (error) {
        res.status(500).json({ message: 'Error updating content', error: error.message });
    }
});

export default router;
