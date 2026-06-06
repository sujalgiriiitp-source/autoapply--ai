// =============================================
// AutoApply AI — Form Matching Routes
// =============================================

import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { formMatcherService } from '../services/form-matcher.service';
import { prisma } from '../server';

export const formRouter = Router();
formRouter.use(authMiddleware);

// ---- Validation ----

const matchSchema = z.object({
  fields: z.array(z.object({
    label: z.string(),
    type: z.string(),
    name: z.string().optional(),
    id: z.string().optional(),
    placeholder: z.string().optional(),
    index: z.number(),
  })),
  formUrl: z.string().optional(),
  formTitle: z.string().optional(),
});

// ---- Routes ----

/** POST /api/forms/match — Match form fields to user profile */
formRouter.post('/match', validate(matchSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { fields, formUrl, formTitle } = req.body;
    
    const result = await formMatcherService.matchFields(req.userId!, fields);
    
    // Log the fill action for audit
    await prisma.auditLog.create({
      data: {
        userId: req.userId!,
        action: 'form_fill',
        formUrl: formUrl || null,
        fieldsDetected: result.totalFields,
        fieldsFilled: result.matchedCount,
        metadata: JSON.stringify({ formTitle }),
      },
    });
    
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});
