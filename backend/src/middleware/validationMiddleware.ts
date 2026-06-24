import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';

// Middleware to validate request body using a Zod schema
export const validateRequest = (schema: z.ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          message: 'Validation failed',
          errors: error.issues.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
      } else {
        res.status(400).json({ message: 'Bad request', error });
      }
    }
  };
};

// 1. User Authentication Schemas
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['Client', 'Freelancer', 'Admin']),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

// 2. Project Creation Schema
export const projectSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  budget: z.preprocess(
    (val) => (typeof val === 'string' ? parseFloat(val) : val),
    z.number().positive('Budget must be a positive number')
  ),
  category: z.string().min(2, 'Category is required'),
  skills: z.array(z.string()).min(1, 'At least one skill is required'),
  deadline: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid deadline date format',
  }),
});

// 3. Bid Placement Schema
export const bidSchema = z.object({
  amount: z.preprocess(
    (val) => (typeof val === 'string' ? parseFloat(val) : val),
    z.number().positive('Bid amount must be a positive number')
  ),
  deliveryDays: z.preprocess(
    (val) => (typeof val === 'string' ? parseInt(val, 10) : val),
    z.number().int().positive('Delivery days must be a positive integer')
  ),
  coverLetter: z.string().min(10, 'Cover letter must be at least 10 characters'),
});

// 4. Bid Status Schema
export const bidStatusSchema = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED']),
});
