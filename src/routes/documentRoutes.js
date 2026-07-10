import express from 'express';
import multer from 'multer';
import { uploadDocument, verifyDocument, getDocumentHistory, searchDocumentsByTags, searchDocumentsByName } from '../controllers/documentController.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' }); 

router.post('/upload', upload.single('document'), uploadDocument);
router.get('/verify/:hash', verifyDocument);
router.get('/history', getDocumentHistory);
router.get('/search', searchDocumentsByTags);
router.get('/search-name', searchDocumentsByName);

export default router;
