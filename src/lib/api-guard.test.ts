import { afterEach, describe, expect, it } from 'vitest';
import { guardAdminRequest, guardRequest } from './api-guard';
import { SESSION_COOKIE, signSession } from './auth';

describe('api-guard guest vs admin', () => {
  const savedPassword = process.env.PASSWORD;
  const savedGuest = process.env.GUEST_ACCESS;

  afterEach(() => {
    if (savedPassword === undefined) delete process.env.PASSWORD;
    else process.env.PASSWORD = savedPassword;
    if (savedGuest === undefined) delete process.env.GUEST_ACCESS;
    else process.env.GUEST_ACCESS = savedGuest;
  });

  it('GUEST_ACCESS=true 时放行访客浏览接口，但管理接口仍返回 401', () => {
    process.env.PASSWORD = 'admin-secret';
    process.env.GUEST_ACCESS = 'true';

    const guestReq = new Request('https://tv.rushia.eu.org/api/search');
    expect(guardRequest(guestReq)).toBeNull();

    const adminRes = guardAdminRequest(guestReq);
    expect(adminRes).not.toBeNull();
    expect(adminRes?.status).toBe(401);
  });

  it('携带有效管理员会话 Cookie 时管理接口放行', () => {
    process.env.PASSWORD = 'admin-secret';
    process.env.GUEST_ACCESS = 'true';
    const { token } = signSession();
    const authedReq = new Request('https://tv.rushia.eu.org/api/publish', {
      headers: { cookie: `${SESSION_COOKIE}=${encodeURIComponent(token)}` },
    });
    expect(guardAdminRequest(authedReq)).toBeNull();
  });
});
