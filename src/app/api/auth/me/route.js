import { NextResponse } from 'next/server';
import { verifyToken, COOKIE_NAME } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    const verified = verifyToken(token);
    if (verified) {
      return NextResponse.json({
        authenticated: true,
        user: verified.u,
      });
    }
    return NextResponse.json({ authenticated: false });
  } catch (err) {
    return NextResponse.json({ authenticated: false });
  }
}
