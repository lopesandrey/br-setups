import { z } from "zod";

/**
 * Base password validation rules
 */
const passwordValidation = z
  .string()
  .min(8, "Senha deve ter pelo menos 8 caracteres")
  .regex(/[A-Z]/, "Senha deve conter pelo menos uma letra maiúscula")
  .regex(/[a-z]/, "Senha deve conter pelo menos uma letra minúscula")
  .regex(/[0-9]/, "Senha deve conter pelo menos um número");

/**
 * Registration schema for API
 * Used by the server to validate registration requests
 * Does NOT include confirmPassword (that's a UI concern)
 */
export const registerApiSchema = z.object({
  email: z.string().min(1, "Email é obrigatório").email("Email inválido"),
  name: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome muito longo"),
  country: z
    .string()
    .length(2, "Código de país inválido")
    .regex(/^[A-Z]{2}$/, "Use código ISO de 2 letras (ex: BR, US)"),
  password: passwordValidation,
});

/**
 * Registration schema for form (client-side)
 * Includes confirmPassword for UI validation
 */
export const registerSchema = registerApiSchema
  .extend({
    confirmPassword: z.string().min(1, "Confirme sua senha"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Senhas não conferem",
    path: ["confirmPassword"],
  });

/**
 * Login schema
 * Validates user login data
 */
export const loginSchema = z.object({
  email: z.string().min(1, "Email é obrigatório").email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

/**
 * Password reset request schema
 */
export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email é obrigatório").email("Email inválido"),
});

/**
 * Password reset schema
 */
export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Senha deve ter pelo menos 8 caracteres")
      .regex(/[A-Z]/, "Senha deve conter pelo menos uma letra maiúscula")
      .regex(/[a-z]/, "Senha deve conter pelo menos uma letra minúscula")
      .regex(/[0-9]/, "Senha deve conter pelo menos um número"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Senhas não conferem",
    path: ["confirmPassword"],
  });

/**
 * Profile update schema
 */
export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome muito longo")
    .optional(),
  country: z
    .string()
    .length(2, "Código de país inválido")
    .regex(/^[A-Z]{2}$/, "Use código ISO de 2 letras (ex: BR, US)")
    .optional(),
});

// Type exports
export type RegisterApiInput = z.infer<typeof registerApiSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
