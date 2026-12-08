import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';

export const contactRouter = Router();

export const contactMessageSchema = z.object({
  name: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(255),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(10).max(5000),
});

contactRouter.post('/', async (request, response) => {
  const parsed = contactMessageSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: 'Invalid contact message', details: parsed.error.issues });
    return;
  }

  try {
    await pool.query(
      `INSERT INTO contact_messages (name, email, subject, message)
       VALUES ($1, $2, $3, $4)`,
      [
        parsed.data.name,
        parsed.data.email.toLowerCase(),
        parsed.data.subject,
        parsed.data.message,
      ],
    );
    response.status(201).json({ message: 'Votre message a bien été enregistré.' });
  } catch (error) {
    console.error('Contact message submission failed:', error);
    response.status(500).json({ error: 'Contact message submission failed' });
  }
});
