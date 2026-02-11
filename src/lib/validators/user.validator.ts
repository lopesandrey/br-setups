/**
 * User profile validation schemas
 */

import { z } from "zod";

/**
 * Profile update validation schema
 */
export const profileUpdateSchema = z.object({
  name: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome muito longo")
    .optional(),
  country: z
    .string()
    .length(2, "Código de país deve ter 2 letras")
    .regex(/^[A-Z]{2}$/, "Use código ISO de 2 letras maiúsculas")
    .optional(),
});

/**
 * Favorite action validation schema
 */
export const favoriteSchema = z.object({
  setupId: z.string().uuid("ID de setup inválido"),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type FavoriteInput = z.infer<typeof favoriteSchema>;
