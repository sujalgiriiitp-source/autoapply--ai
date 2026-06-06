// =============================================
// AutoApply AI — Scholarship Routes
// =============================================

import { Router, Response, NextFunction, Request } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../server';

export const scholarshipRouter = Router();

/** GET /api/scholarships — Public list of scholarships (with filters) */
scholarshipRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, state, search, page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = Math.min(parseInt(limit as string, 10), 50);
    const skip = (pageNum - 1) * limitNum;
    
    // Build where clause
    const where: Record<string, unknown> = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { provider: { contains: search as string } },
      ];
    }
    
    // For SQLite, we can't use array contains — filter in JS
    const scholarships = await prisma.scholarship.findMany({
      where,
      orderBy: { deadline: 'asc' },
      skip,
      take: limitNum,
    });
    
    // Filter by category/state in JS (since stored as JSON strings in SQLite)
    let filtered = scholarships;
    if (category) {
      filtered = filtered.filter(s => {
        const cats = JSON.parse(s.categoryEligibility || '[]');
        return cats.includes(category);
      });
    }
    if (state) {
      filtered = filtered.filter(s => {
        const states = JSON.parse(s.applicableStates || '[]');
        return states.length === 0 || states.includes(state); // empty = all states
      });
    }
    
    const total = await prisma.scholarship.count({ where });
    
    res.json({
      success: true,
      data: filtered,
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

/** GET /api/scholarships/eligible — Get scholarships user is eligible for */
scholarshipRouter.get('/eligible', authMiddleware, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: req.userId! },
    });
    
    const education = await prisma.education.findFirst({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
    });
    
    const allScholarships = await prisma.scholarship.findMany();
    
    const results = allScholarships.map(scholarship => {
      const reasons: string[] = [];
      const missingFields: string[] = [];
      
      // Category check
      const cats = JSON.parse(scholarship.categoryEligibility || '[]') as string[];
      if (cats.length > 0) {
        if (!profile?.category) {
          missingFields.push('category');
        } else if (!cats.includes(profile.category)) {
          reasons.push(`Category ${profile.category} not eligible (requires: ${cats.join(', ')})`);
        }
      }
      
      // Income check
      if (scholarship.maxIncome) {
        if (!profile?.annualIncome) {
          missingFields.push('annualIncome');
        } else if (profile.annualIncome > scholarship.maxIncome) {
          reasons.push(`Income ₹${profile.annualIncome.toLocaleString()} exceeds limit ₹${scholarship.maxIncome.toLocaleString()}`);
        }
      }
      
      // Percentage check
      if (scholarship.minPercentage) {
        if (!education?.percentage) {
          missingFields.push('percentage');
        } else if (education.percentage < scholarship.minPercentage) {
          reasons.push(`Marks ${education.percentage}% below minimum ${scholarship.minPercentage}%`);
        }
      }
      
      // State check
      const states = JSON.parse(scholarship.applicableStates || '[]') as string[];
      if (states.length > 0) {
        if (!profile?.state) {
          missingFields.push('state');
        } else if (!states.includes(profile.state)) {
          reasons.push(`State ${profile.state} not in eligible states`);
        }
      }
      
      // Deadline check
      if (scholarship.deadline && new Date(scholarship.deadline) < new Date()) {
        reasons.push('Deadline has passed');
      }
      
      return {
        scholarshipId: scholarship.id,
        scholarship,
        isEligible: reasons.length === 0,
        reasons,
        missingFields,
      };
    });
    
    // Sort: eligible first, then by deadline
    results.sort((a, b) => {
      if (a.isEligible && !b.isEligible) return -1;
      if (!a.isEligible && b.isEligible) return 1;
      return 0;
    });
    
    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
});

/** GET /api/scholarships/:id — Get single scholarship detail */
scholarshipRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const scholarship = await prisma.scholarship.findUnique({
      where: { id: req.params.id },
    });
    
    if (!scholarship) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Scholarship not found' },
      });
      return;
    }
    
    res.json({ success: true, data: scholarship });
  } catch (error) {
    next(error);
  }
});
