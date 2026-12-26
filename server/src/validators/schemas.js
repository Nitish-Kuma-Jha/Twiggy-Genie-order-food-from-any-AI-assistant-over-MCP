import {z} from 'zod'
export const profile = z.object({
  diet: z.enum(['veg', 'nonveg', 'jain', 'egg']),
  allergens: z.array(z.enum(['soy', 'egg', 'tree_nut', 'gluten', 'peanut', 'dairy', 'shellfish'])).default([]),
  city: z.string(), budget: z.number().nonnegative().nullish(), name: z.string().max(60).optional(),
  phone: z.string().max(20).optional(), address: z.string().max(200).optional(),
  other_allergens: z.array(z.string().trim().min(3).max(30)).max(10).default([]),
  photo: z.union([z.literal(''), z.string().url().max(500).regex(/^https?:/i)]).optional(),
  language: z.enum(['en', 'hi', 'hinglish']).optional()
})
export const credentials = z.object({email: z.string().email(), password: z.string().min(6)})
export const cartItem = z.object({dish_id: z.string(), qty: z.number().int()})
export const chatTitle = z.string().min(1).max(60)
export const chatText = z.string().min(1).max(500)
