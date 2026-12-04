import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '@/lib/constants';
import { decodePathSlug } from '@/lib/utils';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const decodedSlug = decodePathSlug(slug);
    const body = await request.json().catch(() => ({}));
    const visitorId = request.headers.get('x-visitor-id') || '';
    const userAgent = request.headers.get('user-agent') || '';
    const forwardedFor =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      '';
    const realIp = forwardedFor.split(',')[0]?.trim() || '';

    const backendUrl = `${getApiBaseUrl()}/api/analytics/properties/${encodeURIComponent(decodedSlug)}/view/`;
    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(visitorId ? { 'X-Visitor-Id': visitorId.slice(0, 36) } : {}),
        ...(userAgent ? { 'User-Agent': userAgent } : {}),
        ...(forwardedFor ? { 'X-Forwarded-For': forwardedFor } : {}),
        ...(realIp ? { 'X-Real-IP': realIp } : {}),
      },
      body: JSON.stringify(body || {}),
      cache: 'no-store',
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : { ok: false };

    const nextResponse = NextResponse.json(data, { status: response.status });
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      nextResponse.headers.set('set-cookie', setCookie);
    }
    return nextResponse;
  } catch (error) {
    return NextResponse.json({ ok: false, error: 'tracking_failed' }, { status: 500 });
  }
}
