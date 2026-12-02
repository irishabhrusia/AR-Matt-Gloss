import { NextResponse } from 'next/server';
import {
  verifyToken,
  COOKIE_NAME,
  resolveAdminCredentials,
  updateAdminCredentials,
  signToken,
} from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    const verified = verifyToken(token);
    if (!verified) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const creds = await resolveAdminCredentials();
    return NextResponse.json({
      success: true,
      username: creds.username,
      isCustom: Boolean(creds.isCustom),
      source: creds.source,
      updatedAt: creds.updatedAt || null,
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Failed to load admin credentials' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    const verified = verifyToken(token);
    if (!verified) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { currentPassword, newUsername, newPassword, confirmPassword } = body || {};

    if (!currentPassword || typeof currentPassword !== 'string') {
      return NextResponse.json({ success: false, error: 'Please enter your current password.' }, { status: 400 });
    }

    if (typeof newPassword === 'string' && newPassword.length > 0 && newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, error: 'New password and confirmation do not match.' },
        { status: 400 }
      );
    }

    const updated = await updateAdminCredentials({
      currentPassword,
      newUsername,
      newPassword,
    });

    const refreshedToken = signToken(updated.username);
    const res = NextResponse.json({
      success: true,
      message: 'Admin credentials updated successfully.',
      username: updated.username,
      isCustom: updated.isCustom,
      source: updated.source,
      updatedAt: updated.updatedAt,
    });

    res.cookies.set({
      name: COOKIE_NAME,
      value: refreshedToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return res;
  } catch (err) {
    const status = err.statusCode || 500;
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to update admin credentials' },
      { status }
    );
  }
}
