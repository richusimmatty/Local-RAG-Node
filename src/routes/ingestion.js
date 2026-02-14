import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { ingestDocument } from '../services/ingestionService.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        const uploadDir = './uploads';
        try {
            await fs.mkdir(uploadDir, { recursive: true });
            cb(null, uploadDir);
        } catch (error) {
            cb(error);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['.pdf', '.txt', '.docx'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowedTypes.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error(`Unsupported file type: ${ext}. Allowed: ${allowedTypes.join(', ')}`));
        }
    }
});

/**
 * POST /api/ingest
 * Upload and ingest a document
 */
router.post('/ingest', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { path: filePath, originalname } = req.file;

        // Process the document
        const result = await ingestDocument(filePath, originalname);

        // Clean up uploaded file
        await fs.unlink(filePath);

        res.json({
            success: true,
            message: result.message,
            documentId: result.documentId,
        });
    } catch (error) {
        console.error('Ingestion endpoint error:', error);

        // Clean up file if it exists
        if (req.file?.path) {
            try {
                await fs.unlink(req.file.path);
            } catch (unlinkError) {
                console.error('Error cleaning up file:', unlinkError);
            }
        }

        res.status(500).json({
            success: false,
            error: error.message || 'Ingestion failed',
        });
    }
});

export default router;
