import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { ForbiddenException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import { AuthService } from './auth.service';

describe('AuthService — Security & OTP Verification', () => {
  it('blocks privilege escalation to SUPER_ADMIN or staff roles during verifyOtp', async () => {
    const otpHash = await bcrypt.hash('123456', 4);
    const auditLogs: any[] = [];

    const mockPrisma: any = {
      user: {
        findUnique: async () => ({
          id: 'user-1',
          phone: '+233244123456',
          name: 'Attacker',
          role: UserRole.CUSTOMER,
          otpSecret: otpHash,
          otpExpiresAt: new Date(Date.now() + 60_000),
          customerProfile: { id: 'cust-1' },
          providerProfile: null,
        }),
      },
    };
    const mockJwt: any = { sign: () => 'jwt-token' };
    const mockAudit: any = {
      log: async (entry: any) => {
        auditLogs.push(entry);
      },
    };

    const service = new AuthService(mockPrisma, mockJwt, mockAudit);

    for (const staffRole of ['SUPER_ADMIN', 'ADMIN', 'FINANCE', 'DISPATCHER', 'AGENT']) {
      await assert.rejects(
        () => service.verifyOtp('0244123456', '123456', 'Attacker', staffRole),
        ForbiddenException,
      );
    }

    assert.equal(auditLogs.length, 5);
    assert.equal(auditLogs[0].action, 'SECURITY_ROLE_ESCALATION_BLOCKED');
  });

  it('rejects expired OTP codes', async () => {
    const otpHash = await bcrypt.hash('123456', 4);
    const mockPrisma: any = {
      user: {
        findUnique: async () => ({
          id: 'user-1',
          phone: '+233244123456',
          role: UserRole.CUSTOMER,
          otpSecret: otpHash,
          otpExpiresAt: new Date(Date.now() - 1000),
        }),
      },
    };
    const service = new AuthService(mockPrisma, { sign: () => '' } as any, { log: async () => {} } as any);

    await assert.rejects(
      () => service.verifyOtp('0244123456', '123456'),
      BadRequestException,
    );
  });

  it('blocks suspended users from requesting or verifying OTPs (F-07)', async () => {
    const mockPrisma: any = {
      user: {
        findUnique: async () => ({
          id: 'user-susp',
          phone: '+233244123456',
          role: UserRole.CUSTOMER,
          status: 'SUSPENDED',
          otpSecret: 'hash',
          otpExpiresAt: new Date(Date.now() + 60_000),
        }),
      },
    };
    const service = new AuthService(mockPrisma, { sign: () => '' } as any, { log: async () => {} } as any);

    await assert.rejects(() => service.requestOtp('0244123456'), ForbiddenException);
    await assert.rejects(() => service.verifyOtp('0244123456', '123456'), ForbiddenException);
  });

  it('persists OTP failure count and locks account after 5 invalid attempts (F-06)', async () => {
    const otpHash = await bcrypt.hash('654321', 4);
    let storedUser: any = {
      id: 'user-lock',
      phone: '+233244123456',
      role: UserRole.CUSTOMER,
      status: 'ACTIVE',
      otpSecret: otpHash,
      otpExpiresAt: new Date(Date.now() + 60_000),
      otpFailedAttempts: 4,
      otpLockedUntil: null,
    };
    const auditLogs: any[] = [];
    const mockPrisma: any = {
      user: {
        findUnique: async () => storedUser,
        update: async ({ data }: any) => {
          storedUser = { ...storedUser, ...data };
          return storedUser;
        },
      },
    };
    const service = new AuthService(mockPrisma, { sign: () => '' } as any, {
      log: async (entry: any) => auditLogs.push(entry),
    } as any);

    await assert.rejects(() => service.verifyOtp('0244123456', '000000'), ForbiddenException);
    assert.equal(storedUser.otpFailedAttempts, 5);
    assert.ok(storedUser.otpLockedUntil instanceof Date);
    assert.equal(storedUser.otpSecret, null);
    assert.equal(auditLogs[0].action, 'SECURITY_OTP_LOCKOUT');
  });

  it('requires secondary staff passcode for SUPER_ADMIN/staff login (F-03)', async () => {
    const otpHash = await bcrypt.hash('123456', 4);
    const auditLogs: any[] = [];
    const mockPrisma: any = {
      user: {
        findUnique: async () => ({
          id: 'admin-1',
          phone: '+233302000000',
          name: 'Super Admin',
          role: UserRole.SUPER_ADMIN,
          status: 'ACTIVE',
          otpSecret: otpHash,
          otpExpiresAt: new Date(Date.now() + 60_000),
          otpFailedAttempts: 0,
          otpLockedUntil: null,
          customerProfile: null,
          providerProfile: null,
        }),
        update: async ({ data }: any) => ({
          id: 'admin-1',
          phone: '+233302000000',
          name: 'Super Admin',
          role: data.role,
          language: 'en',
          status: 'ACTIVE',
          customerProfile: null,
          providerProfile: null,
        }),
      },
    };
    const service = new AuthService(mockPrisma, { sign: () => 'staff-jwt' } as any, {
      log: async (entry: any) => auditLogs.push(entry),
    } as any);

    await assert.rejects(
      () => service.verifyOtp('+233302000000', '123456', undefined, undefined, 'wrong-pass'),
      ForbiddenException,
    );
    assert.equal(auditLogs[0].action, 'SECURITY_STAFF_PASSCODE_FAILED');

    const ok = await service.verifyOtp('+233302000000', '123456', undefined, undefined, 'vagrova-dev-staff');
    assert.equal(ok.accessToken, 'staff-jwt');
  });
});
