import { NextResponse } from 'next/server';
import {
  resolveAdminCredentials,
  getAdminCredentials,
  verifyAdminPassword,
  signToken,
  COOKIE_NAME,
} from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, password } = body || {};

    const creds = await resolveAdminCredentials();
    const envCreds = getAdminCredentials();

    const matchesResolved =
      typeof username === 'string' &&
      typeof password === 'string' &&
      username.trim() === creds.username &&
      verifyAdminPassword(password, creds);

    const matchesEnv =
      typeof username === 'string' &&
      typeof password === 'string' &&
      typeof envCreds.password === 'string' &&
      envCreds.password.trim().length > 0 &&
      username.trim().toLowerCase() === (envCreds.username || '').trim().toLowerCase() &&
      password.trim() === envCreds.password.trim();

    if (matchesResolved || matchesEnv) {
      const activeUser = matchesResolved ? creds.username : envCreds.username;
      const token = signToken(activeUser);
      const res = NextResponse.json({
        success: true,
        message: 'Authenticated successfully',
        user: activeUser,
      });

      res.cookies.set({
        name: COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60, // 7 days
      });

      return res;
    }

    return NextResponse.json(
      { success: false, error: 'Invalid username or password' },
      { status: 401 }
    );
  } catch (err) {
    console.error('API POST /api/auth/login error:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Server authentication error' },
      { status: 500 }
    );
  }
}
