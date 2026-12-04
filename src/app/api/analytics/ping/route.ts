import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '@/lib/constants';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const backendUrl = `${getApiBaseUrl()}/api/analytics/ping/`;
    const userAgent = request.headers.get('user-agent') || '';
    const forwardedFor =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      '';
    const realIp = forwardedFor.split(',')[0]?.trim() || '';

    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userAgent ? { 'User-Agent': userAgent } : {}),
        ...(forwardedFor ? { 'X-Forwarded-For': forwardedFor } : {}),
        ...(realIp ? { 'X-Real-IP': realIp } : {}),
      },
      body: JSON.stringify({
        token: body?.token || '',
        tick: body?.tick || 0,
      }),
      cache: 'no-store',
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : { ok: false };

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json({ ok: false, error: 'tracking_failed' }, { status: 500 });
  }
}