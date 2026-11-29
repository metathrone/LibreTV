import { NextResponse } from 'next/server';
import { isPasswordConfigured, sessionRoleFromCookieHeader } from './auth';

/** 浏览/播放 API 守卫：未配置密码时放行；配置密码后 user/admin 均可访问，未登录返回 401 */
export function guardRequest(req: Request): NextResponse | null {
  if (!isPasswordConfigured()) {
    return null;
  }
  if (!sessionRoleFromCookieHeader(req.headers.get('cookie'))) {
    return NextResponse.json({ error: '未登录' }, { status: 401 });
  }
  return null;
}

/** 管理 API 守卫：未登录返回 401，普通用户返回 403，仅 admin 放行 */
export function guardAdminRequest(req: Request): NextResponse | null {
  if (!isPasswordConfigured()) {
    return null;
  }
  const role = sessionRoleFromCookieHeader(req.headers.get('cookie'));
  if (!role) {
    return NextResponse.json({ error: '未登录' }, { status: 401 });
  }
  if (role !== 'admin') {
    return NextResponse.json({ error: '需要管理员权限' }, { status: 403 });
  }
  return null;
}

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}
