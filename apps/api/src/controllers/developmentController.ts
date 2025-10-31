import { Request, Response } from 'express';
import { seed } from '@repo/database';

export class DevelopmentController {
  async seedDatabase(req: Request, res: Response) {
    try {
      // Simple auth check for development endpoint
      const authHeader = req.headers.authorization;
      if (authHeader !== `Bearer ${process.env.ADMIN_API_KEY || 'admin-key'}`) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      await seed();
      res.json({ message: 'Database seeded successfully' });
    } catch (error) {
      console.error('Error seeding database:', error);
      res.status(500).json({ error: 'Failed to seed database' });
    }
  }
}
