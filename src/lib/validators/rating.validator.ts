import { z } from "zod";
import { RATING } from "@/constants/rating.constants";

/**
 * Schema for creating/updating a rating
 */
export const ratingSchema = z.object({
  setupId: z.string().uuid("ID de setup inválido"),
  stars: z
    .number()
    .int("Estrelas devem ser um número inteiro")
    .min(RATING.MIN_STARS, `Mínimo de ${RATING.MIN_STARS} estrela`)
    .max(RATING.MAX_STARS, `Máximo de ${RATING.MAX_STARS} estrelas`),
  comment: z.string().max(500, "Comentário muito longo").optional(),
});

/**
 * Schema for rating params (setupId in URL)
 */
export const ratingParamsSchema = z.object({
  setupId: z.string().uuid("ID de setup inválido"),
});

export type RatingInput = z.infer<typeof ratingSchema>;
export type RatingParams = z.infer<typeof ratingParamsSchema>;
