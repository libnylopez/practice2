import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { Users } from '../models/user.model.js';
import { Tokens } from '../models/token.model.js';
import { hashPassword } from '../utils/hash.js';
import { generateResetTokenPlain, sha256Hex } from '../utils/crypto.js';
import { registerSchema, loginSchema, forgotSchema, resetSchema } from '../utils/validators.js';

function signJwt(user) {
  const payload = { sub: user.id, username: user.username };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '2h' });
}


export async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);
    if (Users.existsEmail(data.email)) throw new AppError('Email ya registrado', 409);
    if (Users.existsUsername(data.username)) throw new AppError('Username ya registrado', 409);

    const pwdHash = await hashPassword(data.password);
    const user = Users.create({ email: data.email, username: data.username, passwordHash: pwdHash });

    return res.status(201).json({
      message: 'Usuario registrado',
      user: { id: user.id, email: user.email, username: user.username, createdAt: user.createdAt }
    });
  } catch (err) {
    next(err);
  }
}


export async function login(req, res, next) {
  try {
    const { emailOrUsername, password } = loginSchema.parse(req.body);
    const user = await Users.checkCredentials(emailOrUsername, password);
    if (!user) throw new AppError('Credenciales inválidas', 401);

    const token = signJwt(user);
    return res.json({
      message: 'Login exitoso',
      token,
      user: { id: user.id, email: user.email, username: user.username }
    });
  } catch (err) {
    next(err);
  }
}


export async function forgotPassword(req, res, next) {
  try {
    const { emailOrUsername } = forgotSchema.parse(req.body);

    
    const user =
      Users.findByEmail(emailOrUsername) ||
      Users.findByUsername(emailOrUsername) ||
      null;

    if (user) {
      
      Tokens.invalidateAllForUser(user.id);
      const tokenPlain = generateResetTokenPlain(32);
      const tokenHash = sha256Hex(tokenPlain);
      Tokens.createResetToken({ tokenHash, userId: user.id });

      if (env.NODE_ENV !== 'production') {
        const link = `${env.BASE_URL}/auth/reset-password?token=${encodeURIComponent(tokenPlain)}`;
        return res.json({
          message: 'Si la cuenta existe, recibirás un enlace de recuperación.',
          devResetLink: link
        });
      }
    }

    return res.json({ message: 'Si la cuenta existe, recibirás un enlace de recuperación.' });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const tokenPlain = req.query.token;
    if (!tokenPlain) throw new AppError('token es requerido en la query', 400);

    const { password } = resetSchema.parse(req.body);

    const tokenHash = sha256Hex(tokenPlain);
    const rec = Tokens.findByHash(tokenHash);
    if (!Tokens.isValid(rec)) throw new AppError('Token inválido o expirado', 400);

    const user = Users.findById(rec.userId);
    if (!user) throw new AppError('Usuario no encontrado para este token', 404);

    const newHash = await hashPassword(password);
    if (newHash === user.passwordHash) {
      throw new AppError('La nueva contraseña no puede ser igual a la anterior', 400);
    }

    await Users.updatePassword(user.id, newHash);
    Tokens.markUsed(tokenHash);
    Tokens.invalidateAllForUser(user.id); 
    Tokens.purgeExpired();

    return res.json({ message: 'Contraseña actualizada. Inicia sesión con la nueva.' });
  } catch (err) {
    next(err);
  }
}


