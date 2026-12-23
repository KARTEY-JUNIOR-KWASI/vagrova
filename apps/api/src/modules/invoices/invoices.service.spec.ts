import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { InvoiceKind, UserRole } from '@prisma/client';
import { InvoicesService } from './invoices.service';

describe('InvoicesService (F-02 PDF persistence)', () => {
  const mockAuditService: any = { log: async () => undefined };
  const mockStorageService: any = { uploadFile: async () => 'invoices/mock.pdf' };

  it('dynamically regenerates PDF buffer from immutable DB record when local file is missing', async () => {
    const prisma: any = {
      invoice: {
        findUnique: async () => ({
          id: 'inv-1',
          invoiceNumber: 'VGI-PF-001001',
          kind: InvoiceKind.PRO_FORMA,
          pdfKey: 'invoices/missing-after-redeploy.pdf',
          subtotalMinor: 150000n,
          taxMinor: 0n,
          totalMinor: 150000n,
          createdAt: new Date('2026-12-01T10:00:00Z'),
          expiresAt: new Date('2026-12-04T10:00:00Z'),
          notes: 'Valid for 72 hours',
          quote: {
            jobRequest: {
              jobNumber: 'VG-1001',
              vehicleType: 'TIPPER_TRUCK',
              description: 'Hauling laterite',
              pickupAddress: 'Tema',
              deliveryAddress: 'Accra',
              equipmentType: { name: 'Tipper Truck 20T' },
              projectDetail: null,
              customer: {
                userId: 'cust-user-1',
                user: { name: 'Kwame Mensah', phone: '0244000001' },
              },
            },
          },
        }),
      },
    };

    const service = new InvoicesService(prisma, mockAuditService, mockStorageService);
    const result = await service.getInvoicePdfFile(
      { id: 'cust-user-1', role: UserRole.CUSTOMER } as any,
      'inv-1',
    );

    assert.equal(result.invoiceNumber, 'VGI-PF-001001');
    assert.ok(Buffer.isBuffer(result.buffer));
    assert.equal(result.buffer.subarray(0, 4).toString(), '%PDF');
  });

  it('blocks unauthorized users from downloading another customer invoice', async () => {
    const prisma: any = {
      invoice: {
        findUnique: async () => ({
          id: 'inv-1',
          invoiceNumber: 'VGI-PF-001001',
          quote: {
            jobRequest: {
              customer: { userId: 'cust-user-1', user: {} },
            },
          },
        }),
      },
    };

    const service = new InvoicesService(prisma, mockAuditService, mockStorageService);
    await assert.rejects(
      () => service.getInvoicePdfFile({ id: 'other-user', role: UserRole.CUSTOMER } as any, 'inv-1'),
      ForbiddenException,
    );
  });

  it('throws NotFoundException when invoice does not exist', async () => {
    const prisma: any = {
      invoice: { findUnique: async () => null },
    };

    const service = new InvoicesService(prisma, mockAuditService, mockStorageService);
    await assert.rejects(
      () => service.getInvoicePdfFile({ id: 'staff-1', role: UserRole.ADMIN } as any, 'missing'),
      NotFoundException,
    );
  });
});
