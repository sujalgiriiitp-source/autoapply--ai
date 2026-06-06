// =============================================
// AutoApply AI — Document Routes
// =============================================

import { Router, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../server';
import { AppError } from '../middleware/error.middleware';

export const documentRouter = Router();
documentRouter.use(authMiddleware);

// ---- File Upload Config ----

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/webp',
  'application/pdf',
];

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError(400, 'INVALID_FILE_TYPE', `Unsupported file type: ${file.mimetype}. Allowed: JPEG, PNG, WebP, PDF`));
    }
  },
});

// ---- Validation ----

const VALID_DOC_TYPES = [
  'photo', 'signature', 'aadhaar', 'marksheet_10th', 'marksheet_12th',
  'degree', 'income_certificate', 'caste_certificate', 'domicile_certificate', 'other',
];

// ---- Routes ----

/** POST /api/documents/upload — Upload a document */
documentRouter.post('/upload', upload.single('file'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { docType } = req.body;
    
    if (!docType || !VALID_DOC_TYPES.includes(docType)) {
      // Clean up uploaded file
      if (req.file) fs.unlinkSync(req.file.path);
      throw new AppError(400, 'VALIDATION_ERROR', `Invalid document type. Valid types: ${VALID_DOC_TYPES.join(', ')}`);
    }
    
    if (!req.file) {
      throw new AppError(400, 'VALIDATION_ERROR', 'No file uploaded');
    }
    
    const document = await prisma.document.create({
      data: {
        userId: req.userId!,
        docType,
        originalFilename: req.file.originalname,
        storedPath: req.file.filename,
        fileSizeKb: Math.round(req.file.size / 1024),
        mimeType: req.file.mimetype,
        source: 'upload',
      },
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.userId!,
        action: 'document_upload',
        metadata: JSON.stringify({ docType, filename: req.file.originalname }),
      },
    });
    
    res.status(201).json({ success: true, data: document });
  } catch (error) {
    next(error);
  }
});

/** GET /api/documents — List user's documents */
documentRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const documents = await prisma.document.findMany({
      where: { userId: req.userId! },
      orderBy: { uploadedAt: 'desc' },
    });
    
    res.json({
      success: true,
      data: { documents, totalCount: documents.length },
    });
  } catch (error) {
    next(error);
  }
});

/** GET /api/documents/:id/url — Get signed/served URL for a document */
documentRouter.get('/:id/url', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const doc = await prisma.document.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    
    if (!doc) {
      throw new AppError(404, 'NOT_FOUND', 'Document not found');
    }
    
    // For local storage, serve the file directly
    // In production, return a signed S3/R2 URL
    const filePath = path.resolve(UPLOAD_DIR, doc.storedPath);
    
    if (!fs.existsSync(filePath)) {
      throw new AppError(404, 'NOT_FOUND', 'Document file not found on disk');
    }
    
    res.json({
      success: true,
      data: {
        url: `/api/documents/${doc.id}/file`,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(), // 5 min
      },
    });
  } catch (error) {
    next(error);
  }
});

/** GET /api/documents/:id/file — Serve actual file (local dev only) */
documentRouter.get('/:id/file', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const doc = await prisma.document.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    
    if (!doc) {
      throw new AppError(404, 'NOT_FOUND', 'Document not found');
    }
    
    const filePath = path.resolve(UPLOAD_DIR, doc.storedPath);
    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
});

/** DELETE /api/documents/:id — Delete a document */
documentRouter.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const doc = await prisma.document.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    
    if (!doc) {
      throw new AppError(404, 'NOT_FOUND', 'Document not found');
    }
    
    // Delete file from disk
    const filePath = path.resolve(UPLOAD_DIR, doc.storedPath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    // Delete DB record
    await prisma.document.delete({ where: { id: doc.id } });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.userId!,
        action: 'document_delete',
        metadata: JSON.stringify({ docType: doc.docType, filename: doc.originalFilename }),
      },
    });
    
    res.json({ success: true, data: { message: 'Document deleted' } });
  } catch (error) {
    next(error);
  }
});
