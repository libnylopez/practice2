import { z } from 'zod';

export const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .refine(s => /[A-ZÁÉÍÓÚÑ]/.test(s), 'Debe incluir al menos una mayúscula')
  .refine(s => /[a-záéíóúñ]/.test(s), 'Debe incluir al menos una minúscula')
  .refine(s => /\d/.test(s), 'Debe incluir al menos un número');

export const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/, 'Solo letras, números y _'),
  password: passwordSchema
});

export const loginSchema = z.object({
  emailOrUsername: z.string().min(1, 'emailOrUsername es requerido'),
  password: z.string().min(1, 'password es requerido')
});

export const forgotSchema = z.object({
  emailOrUsername: z.string().min(1, 'emailOrUsername es requerido')
});

export const resetSchema = z.object({
  password: passwordSchema
});
