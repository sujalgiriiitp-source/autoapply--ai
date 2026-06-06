// =============================================
// AutoApply AI — Application Tracker Routes
// =============================================

import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { prisma } from '../server';
import { AppError } from '../middleware/error.middleware';

export const applicationRouter = Router();
applicationRouter.use(authMiddleware);

// ---- Validation ----

const createSchema = z.object({
  scholarshipId: z.string().uuid().optional(),
  formUrl: z.string().url().optional(),
  formName: z.string().min(1).max(255),
  notes: z.string().optional(),
});

const updateSchema = z.object({
  status: z.enum(['draft', 'filled', 'submitted', 'approved', 'rejected']).optional(),
  notes: z.string().optional(),
  submittedAt: z.string().optional(),
});

// ---- Routes ----

/** GET /api/applications — List user's applications */
applicationRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status, page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = Math.min(parseInt(limit as string, 10), 50);
    
    const where: Record<string, unknown> = { userId: req.userId! };
    if (status) where.status = status;
    
    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        include: { scholarship: true },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.application.count({ where }),
    ]);
    
    res.json({
      success: true,
      data: applications,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
});

/** POST /api/applications — Create new application */
applicationRouter.post('/', validate(createSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const application = await prisma.application.create({
      data: {
        userId: req.userId!,
        ...req.body,
      },
      include: { scholarship: true },
    });
    
    res.status(201).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
});

/** PUT /api/applications/:id — Update application status */
applicationRouter.put('/:id', validate(updateSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.application.findFirst({
      where: { id: req.params.id, userId: req.userId! },
    });
    
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Application not found');
    }
    
    const updateData: Record<string, unknown> = { ...req.body };
    
    // Auto-set filledAt when status changes to 'filled'
    if (updateData.status === 'filled' && !existing.filledAt) {
      updateData.filledAt = new Date();
    }
    // Auto-set submittedAt when status changes to 'submitted'
    if (updateData.status === 'submitted' && !existing.submittedAt) {
      updateData.submittedAt = new Date();
    }
    
    const application = await prisma.application.update({
      where: { id: req.params.id },
      data: updateData,
      include: { scholarship: true },
    });
    
    res.json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
});

/** DELETE /api/applications/:id — Delete application */
applicationRouter.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const deleted = await prisma.application.deleteMany({
      where: { id: req.params.id, userId: req.userId! },
    });
    
    if (deleted.count === 0) {
      throw new AppError(404, 'NOT_FOUND', 'Application not found');
    }
    
    res.json({ success: true, data: { message: 'Application deleted' } });
  } catch (error) {
    next(error);
  }
});
