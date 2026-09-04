import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const baseSchema = z.object({
	title: z.string(),
	description: z.string(),
	pubDate: z.coerce.date(),
	updatedDate: z.coerce.date().optional(),
	author: z.string().optional(),
	tags: z.array(z.string()).default([]),
	draft: z.boolean().default(false),
	language: z.enum(['zh-CN', 'en']).default('zh-CN'),
	translationKey: z.string().min(1).optional(),
});

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) => baseSchema.extend({
		heroImage: image().optional(),
	}),
});

const docs = defineCollection({
	loader: glob({ base: './src/content/docs', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) => baseSchema.extend({
		heroImage: image().optional(),
	}),
});

export const collections = { blog, docs };
