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

    if (!creds.passwordHash && !creds.password && !(typeof envCreds.password === 'string' && envCreds.password.trim().length > 0)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Admin credentials are not configured on the server. Set ADMIN_USERNAME and ADMIN_PASSWORD in Vercel Environment Variables.',
        },
        { status: 500 }
      );
    }

    const matchesResolved =
      typeof username === 'string' &&
      typeof password === 'string' &&
      typeof creds.username === 'string' &&
      username.trim().toLowerCase() === creds.username.trim().toLowerCase() &&
      verifyAdminPassword(password, creds);

    const matchesEnv =
      !creds.isCustom &&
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
