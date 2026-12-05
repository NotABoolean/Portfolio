import { z } from 'zod';
   
   export const contactSchema = z.object({
     name: z.string().trim().min(2).max(100),
     email: z.string().trim().email().max(150),
     message: z.string().trim().min(10).max(2000),
     turnstileToken: z.string().min(1),
   });
   
   export type ContactPayload = z.infer<typeof contactSchema>;