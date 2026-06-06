// =============================================
// AutoApply AI — Profile Routes
// =============================================

import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { prisma } from '../server';

export const profileRouter = Router();

// All profile routes require authentication
profileRouter.use(authMiddleware);

// ---- Validation Schemas ----

const profileUpdateSchema = z.object({
  fullName: z.string().max(100).optional(),
  fullNameHindi: z.string().max(100).optional(),
  dob: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  category: z.enum(['SC', 'ST', 'OBC', 'EWS', 'GENERAL']).optional(),
  religion: z.string().max(50).optional(),
  fatherName: z.string().max(100).optional(),
  motherName: z.string().max(100).optional(),
  guardianName: z.string().max(100).optional(),
  fatherOccupation: z.string().max(100).optional(),
  annualIncome: z.number().int().min(0).optional(),
  aadhaarLast4: z.string().length(4).regex(/^\d{4}$/).optional(),
  addressLine1: z.string().max(500).optional(),
  addressLine2: z.string().max(500).optional(),
  villageTown: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  state: z.string().max(50).optional(),
  pincode: z.string().length(6).regex(/^\d{6}$/).optional(),
  domicileState: z.string().max(50).optional(),
}).strict();

const educationSchema = z.object({
  level: z.enum(['10th', '12th', 'UG', 'PG', 'Diploma', 'PhD']),
  boardUniversity: z.string().max(150).optional(),
  institutionName: z.string().max(200).optional(),
  yearOfPassing: z.number().int().min(1990).max(2035).optional(),
  percentage: z.number().min(0).max(100).optional(),
  marksObtained: z.number().int().min(0).optional(),
  totalMarks: z.number().int().min(0).optional(),
  rollNumber: z.string().max(50).optional(),
  subjects: z.string().max(500).optional(),
  isCurrent: z.boolean().optional(),
});

// ---- Routes ----

/** GET /api/profile — Get current user's profile */
profileRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: req.userId! },
    });
    
    if (!profile) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Profile not found' },
      });
      return;
    }
    
    // Calculate profile completion percentage
    const completionFields = [
      'fullName', 'dob', 'gender', 'category', 'fatherName',
      'annualIncome', 'phone', 'email', 'addressLine1',
      'district', 'state', 'pincode',
    ];
    const filledCount = completionFields.filter(f => (profile as Record<string, unknown>)[f] != null).length;
    const completionPercentage = Math.round((filledCount / completionFields.length) * 100);
    
    res.json({
      success: true,
      data: { ...profile, completionPercentage },
    });
  } catch (error) {
    next(error);
  }
});

/** PUT /api/profile — Update profile */
profileRouter.put('/', validate(profileUpdateSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const updateData: Record<string, unknown> = { ...req.body };
    
    // Convert dob string to Date
    if (updateData.dob && typeof updateData.dob === 'string') {
      updateData.dob = new Date(updateData.dob as string);
    }
    
    const profile = await prisma.profile.upsert({
      where: { userId: req.userId! },
      update: updateData,
      create: { userId: req.userId!, ...updateData },
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.userId!,
        action: 'profile_update',
        metadata: JSON.stringify({ fields: Object.keys(req.body) }),
      },
    });
    
    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
});

/** GET /api/profile/education — List education entries */
profileRouter.get('/education', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const education = await prisma.education.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
    });
    
    res.json({ success: true, data: education });
  } catch (error) {
    next(error);
  }
});

/** POST /api/profile/education — Add education entry */
profileRouter.post('/education', validate(educationSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const education = await prisma.education.create({
      data: { userId: req.userId!, ...req.body },
    });
    
    res.status(201).json({ success: true, data: education });
  } catch (error) {
    next(error);
  }
});

/** PUT /api/profile/education/:id — Update education entry */
profileRouter.put('/education/:id', validate(educationSchema.partial()), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const education = await prisma.education.updateMany({
      where: { id: req.params.id, userId: req.userId! },
      data: req.body,
    });
    
    if (education.count === 0) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Education entry not found' },
      });
      return;
    }
    
    res.json({ success: true, data: { message: 'Updated successfully' } });
  } catch (error) {
    next(error);
  }
});

/** DELETE /api/profile/education/:id — Delete education entry */
profileRouter.delete('/education/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const deleted = await prisma.education.deleteMany({
      where: { id: req.params.id, userId: req.userId! },
    });
    
    if (deleted.count === 0) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Education entry not found' },
      });
      return;
    }
    
    res.json({ success: true, data: { message: 'Deleted successfully' } });
  } catch (error) {
    next(error);
  }
});
