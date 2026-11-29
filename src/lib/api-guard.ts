import { NextResponse } from 'next/server';
import { isGuestAccessEnabled, isPasswordConfigured, sessionFromCookieHeader } from './auth';

/** 浏览/播放 API 守卫：开启访客模式或未配置密码时放行；否则要求已登录 */
export function guardRequest(req: Request): NextResponse | null {
  if (isGuestAccessEnabled() || !isPasswordConfigured()) {
    return null;
  }
  if (!sessionFromCookieHeader(req.headers.get('cookie'))) {
    return NextResponse.json({ error: '未登录' }, { status: 401 });
  }
  return null;
}

/** 管理 API 守卫：只要配置了 PASSWORD，无论是否开启访客模式，一律要求管理员会话 */
export function guardAdminRequest(req: Request): NextResponse | null {
  if (!isPasswordConfigured()) {
    return null;
  }
  if (!sessionFromCookieHeader(req.headers.get('cookie'))) {
    return NextResponse.json({ error: '需要管理员登录' }, { status: 401 });
  }
  return null;
}

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}
