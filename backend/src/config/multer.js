import multer from 'multer';
import path from 'path';
import fs from 'fs';

// सुनिश्चित करें कि 'public/uploads' फ़ोल्डर मौजूद है
const uploadDir = 'public/uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// फ़ाइल कहाँ और किस नाम से सेव होगी
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

// केवल Image और Video फ़ाइलें ही allow करने के लिए फ़िल्टर
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
        cb(null, true);
    } else {
        cb(new Error('केवल Image और Video फ़ाइलें ही अपलोड की जा सकती हैं!'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 50 * 1024 * 1024 }, // अधिकतम फ़ाइल साइज़: 50MB
});

// Room के लिए एक साथ 5 images और 1 video अपलोड करने का मिडलवेयर
export const roomMediaUpload = upload.fields([
    { name: 'images', maxCount: 5 },
    { name: 'video', maxCount: 1 },
]);

export default upload;
