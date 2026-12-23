import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'fs';
import * as path from 'path';
import { ForbiddenException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { StorageController } from './storage.controller';

describe('StorageController — Authenticated & Authorized Downloads (F-01)', () => {
  it('blocks customers from downloading another user private document', async () => {
    const tempDir = path.resolve(process.cwd(), 'uploads', 'test-audit');
    fs.mkdirSync(tempDir, { recursive: true });
    const testFile = path.join(tempDir, 'secret-id.jpg');
    fs.writeFileSync(testFile, 'fake-id-bytes');

    try {
      const mockPrisma: any = {
        document: { findFirst: async () => null },
        job: { findFirst: async () => null },
        jobRequest: { findFirst: async () => null },
      };
      const controller = new StorageController({} as any, mockPrisma);
      const mockUser: any = { id: 'cust-1', role: UserRole.CUSTOMER, photoKey: null };

      await assert.rejects(
        () => controller.serveFile(mockUser, 'test-audit', 'secret-id.jpg', {} as any),
        ForbiddenException,
      );
    } finally {
      if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
      if (fs.existsSync(tempDir)) fs.rmdirSync(tempDir);
    }
  });

  it('allows authorized staff to download operational documents', async () => {
    const tempDir = path.resolve(process.cwd(), 'uploads', 'test-audit-staff');
    fs.mkdirSync(tempDir, { recursive: true });
    const testFile = path.join(tempDir, 'doc.jpg');
    fs.writeFileSync(testFile, 'staff-doc');

    try {
      const controller = new StorageController({} as any, {} as any);
      const mockAdmin: any = { id: 'admin-1', role: UserRole.ADMIN, photoKey: null };
      let sentPath = '';
      const mockRes: any = {
        sendFile: (p: string) => {
          sentPath = p;
          return p;
        },
      };

      await controller.serveFile(mockAdmin, 'test-audit-staff', 'doc.jpg', mockRes);
      assert.ok(sentPath.endsWith('doc.jpg'));
    } finally {
      if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
      if (fs.existsSync(tempDir)) fs.rmdirSync(tempDir);
    }
  });
});
