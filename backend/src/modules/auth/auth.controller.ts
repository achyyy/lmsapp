import { Request, Response } from 'express';
import { CookieOptions } from 'express';
import { registerSchema, loginSchema } from './auth.validator';
import * as authService from './auth.service';
import { env } from '../../config/env';

const REFRESH_COOKIE = 'lms_refresh_token';

function refreshCookieOptions(maxAge?: number): CookieOptions {
  return {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'strict' : 'lax',
    domain: env.nodeEnv === 'production' ? env.cookieDomain : undefined,
    maxAge,
    path: '/',
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: 'error', errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { user, tokens } = await authService.register(parsed.data);
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, refreshCookieOptions(30 * 24 * 60 * 60 * 1000));
  res.status(201).json({ status: 'ok', user, accessToken: tokens.accessToken });
}

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: 'error', errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { user, tokens } = await authService.login(parsed.data);
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, refreshCookieOptions(30 * 24 * 60 * 60 * 1000));
  res.status(200).json({ status: 'ok', user, accessToken: tokens.accessToken });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const refreshToken: string | undefined = req.cookies?.[REFRESH_COOKIE];
  if (!refreshToken) {
    res.status(401).json({ status: 'error', message: 'No refresh token.' });
    return;
  }
  const { accessToken } = await authService.refresh(refreshToken);
  res.status(200).json({ status: 'ok', accessToken });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const refreshToken: string | undefined = req.cookies?.[REFRESH_COOKIE];
  await authService.logout(refreshToken || '');
  res.clearCookie(REFRESH_COOKIE, refreshCookieOptions());
  res.status(200).json({ status: 'ok', message: 'Logged out successfully.' });
}

export async function me(req: Request, res: Response): Promise<void> {
  res.status(200).json({ status: 'ok', user: req.user });
}
