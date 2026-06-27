import express from 'express';
import multer from 'multer';
import { uploadDocument, verifyDocument, getDocumentHistory } from '../controllers/documentController.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' }); 

router.post('/upload', upload.single('document'), uploadDocument);
router.get('/verify/:hash', verifyDocument);
router.get('/history', getDocumentHistory); // <-- Our new route!

export default router;
