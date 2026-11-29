import { afterEach, describe, expect, it } from 'vitest';
import { guardAdminRequest, guardRequest } from './api-guard';
import { SESSION_COOKIE, authenticatePassword, signSession } from './auth';

describe('api-guard dual-role (admin vs user)', () => {
  const savedPassword = process.env.PASSWORD;
  const savedUserPassword = process.env.USER_PASSWORD;

  afterEach(() => {
    if (savedPassword === undefined) delete process.env.PASSWORD;
    else process.env.PASSWORD = savedPassword;
    if (savedUserPassword === undefined) delete process.env.USER_PASSWORD;
    else process.env.USER_PASSWORD = savedUserPassword;
  });

  it('未登录时浏览接口与管理接口均返回 401', () => {
    process.env.PASSWORD = 'admin-secret';
    process.env.USER_PASSWORD = 'user-secret';

    const anonReq = new Request('https://tv.rushia.eu.org/api/search');
    expect(guardRequest(anonReq)?.status).toBe(401);
    expect(guardAdminRequest(anonReq)?.status).toBe(401);
  });

  it('USER_PASSWORD 登录后可浏览，但管理接口返回 403', () => {
    process.env.PASSWORD = 'admin-secret';
    process.env.USER_PASSWORD = 'user-secret';

    expect(authenticatePassword('user-secret')).toBe('user');
    const { token } = signSession('user');
    const userReq = new Request('https://tv.rushia.eu.org/api/publish', {
      headers: { cookie: `${SESSION_COOKIE}=${encodeURIComponent(token)}` },
    });
    expect(guardRequest(userReq)).toBeNull();
    expect(guardAdminRequest(userReq)?.status).toBe(403);
  });

  it('PASSWORD（admin）登录后浏览与管理接口均放行', () => {
    process.env.PASSWORD = 'admin-secret';
    process.env.USER_PASSWORD = 'user-secret';

    expect(authenticatePassword('admin-secret')).toBe('admin');
    const { token } = signSession('admin');
    const adminReq = new Request('https://tv.rushia.eu.org/api/publish', {
      headers: { cookie: `${SESSION_COOKIE}=${encodeURIComponent(token)}` },
    });
    expect(guardRequest(adminReq)).toBeNull();
    expect(guardAdminRequest(adminReq)).toBeNull();
  });
});
