import crypto from 'crypto';
import { prisma } from '../../config/db';
import { env } from '../../config/env';
import { hashPassword, comparePassword } from '../../utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { createError } from '../../middleware/errorHandler';
import { RegisterInput, LoginInput } from './auth.validator';

function hashTokenValue(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getRefreshExpiry(): Date {
  const expiryDays = env.jwtRefreshExpiry.endsWith('d')
    ? parseInt(env.jwtRefreshExpiry)
    : 30;
  const expires = new Date();
  expires.setDate(expires.getDate() + expiryDays);
  return expires;
}

async function issueTokens(userId: number, email: string) {
  const tokenId = crypto.randomUUID();
  const accessToken = signAccessToken({ userId: userId.toString(), email });
  const refreshToken = signRefreshToken({ userId: userId.toString(), tokenId });
  const tokenHash = hashTokenValue(refreshToken);
  const expiresAt = getRefreshExpiry();

  await prisma.refreshToken.create({
    data: { userId, tokenHash, expiresAt },
  });

  return { accessToken, refreshToken };
}

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw createError('Email is already registered.', 409);

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: { email: input.email, passwordHash, name: input.name },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  const tokens = await issueTokens(user.id, user.email);
  return { user, tokens };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true, email: true, name: true, passwordHash: true, createdAt: true },
  });
  if (!user) throw createError('Invalid email or password.', 401);

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) throw createError('Invalid email or password.', 401);

  const tokens = await issueTokens(user.id, user.email);
  const { passwordHash: _, ...safeUser } = user;
  return { user: safeUser, tokens };
}

export async function refresh(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw createError('Invalid or expired refresh token.', 401);
  }

  const tokenHash = hashTokenValue(refreshToken);
  const record = await prisma.refreshToken.findFirst({
    where: {
      userId: parseInt(payload.userId, 10),
      tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!record) throw createError('Refresh token is invalid or has been revoked.', 401);

  const user = await prisma.user.findUnique({
    where: { id: parseInt(payload.userId, 10) },
    select: { id: true, email: true },
  });
  if (!user) throw createError('User not found.', 401);

  const accessToken = signAccessToken({
    userId: user.id.toString(),
    email: user.email,
  });

  return { accessToken };
}

export async function logout(refreshToken: string) {
  if (!refreshToken) return;
  const tokenHash = hashTokenValue(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
