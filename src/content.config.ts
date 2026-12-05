  // src/content.config.ts
  import { defineCollection, z } from 'astro:content';
  import { glob } from 'astro/loaders';

  const projects = defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
    schema: z.object({
      lang: z.enum(['ca', 'es', 'en', 'it', 'de']),
      order: z.number().int().positive(),
      title: z.string(),
      stack: z.array(z.string()).min(1),
      repoUrl: z.string().url(),
      problem: z.string(),
      architecture: z.string(),
      results: z.string(),
      hasDemoFacade: z.boolean().default(false),
    }),
  });
export const collections = { projects };