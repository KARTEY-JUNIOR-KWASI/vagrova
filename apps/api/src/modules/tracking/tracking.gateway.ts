import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Optional } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@/common/prisma/prisma.service';
import { NotificationsService } from '@/modules/notifications/notifications.service';
import { getJwtSecret } from '@/common/config/security.config';
import { JobStatus, UserRole } from '@prisma/client';

const STAFF_ROLES: UserRole[] = [
  UserRole.ADMIN,
  UserRole.SUPER_ADMIN,
  UserRole.DISPATCHER,
  UserRole.AGENT,
  UserRole.FINANCE,
];

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/tracking',
})
export class TrackingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(TrackingGateway.name);
  private readonly arrivalAlertsSent = new Set<string>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    @Optional() private readonly notificationsService?: NotificationsService,
  ) {}

  private haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  async handleConnection(client: Socket) {
    try {
      const rawAuth =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace(/^Bearer\s+/i, '');

      if (!rawAuth) {
        this.logger.warn(`[WS] Unauthenticated connection rejected: ${client.id}`);
        client.disconnect(true);
        return;
      }

      const payload = this.jwtService.verify(rawAuth, {
        secret: getJwtSecret(),
      });

      client.data.userId = payload.sub;
      client.data.role = payload.role;
      client.join(`user_${payload.sub}`);
      this.logger.log(`[WS] Authenticated client connected: ${client.id} (User: ${payload.sub})`);
    } catch {
      this.logger.warn(`[WS] Invalid token connection rejected: ${client.id}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`[WS] Client disconnected: ${client.id}`);
  }

  /**
   * Customer, assigned Driver/Owner, or Staff subscribes to live updates for a specific trip.
   */
  @SubscribeMessage('joinJobRoom')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { jobId: string },
  ) {
    const userId = client.data.userId as string | undefined;
    const role = client.data.role as UserRole | undefined;

    if (!userId || !data?.jobId) {
      return { event: 'error', message: 'Unauthorized or missing jobId' };
    }

    const job = await this.prisma.job.findUnique({
      where: { id: data.jobId },
      include: {
        jobRequest: { include: { customer: true } },
        driver: true,
        truck: { include: { owner: true } },
      },
    });

    if (!job) {
      return { event: 'error', message: 'Job not found' };
    }

    const isAllowed =
      (role && STAFF_ROLES.includes(role)) ||
      job.jobRequest.customer.userId === userId ||
      job.driver?.userId === userId ||
      job.truck?.owner.userId === userId;

    if (!isAllowed) {
      this.logger.warn(`[WS] IDOR blocked: User ${userId} tried joining job_${data.jobId}`);
      return { event: 'error', message: 'Forbidden: not authorized for this job' };
    }

    const room = `job_${data.jobId}`;
    client.join(room);
    this.logger.log(`[WS] Client ${client.id} joined room ${room}`);
    return { event: 'joinedRoom', room };
  }

  /**
   * Broadcasts location updates to authorized subscribers listening to this specific job
   */
  broadcastTruckLocation(
    jobId: string,
    location: {
      latitude: number;
      longitude: number;
      heading?: number;
      speed?: number;
      updatedAt: Date;
    },
  ) {
    const room = `job_${jobId}`;
    this.server.to(room).emit('truckLocationUpdated', location);
  }

  /**
   * Streams live GPS coordinates from the assigned Driver's device to the job room.
   */
  @SubscribeMessage('driverPingLocation')
  async handleDriverPingLocation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { jobId: string; latitude: number; longitude: number; speed?: number },
  ) {
    const userId = client.data.userId as string | undefined;
    if (!userId || !data?.jobId) return;

    const job = await this.prisma.job.findUnique({
      where: { id: data.jobId },
      include: {
        driver: true,
        truck: { include: { owner: true } },
        jobRequest: {
          include: {
            customer: { include: { user: true } },
          },
        },
      },
    });

    if (!job) return;
    const isDriver = job.driver?.userId === userId || job.truck?.owner.userId === userId;
    if (!isDriver) return;

    if (job.truckId) {
      await this.prisma.truck.update({
        where: { id: job.truckId },
        data: {
          latitude: data.latitude,
          longitude: data.longitude,
          lastLocationAt: new Date(),
        },
      });
    }

    this.broadcastTruckLocation(data.jobId, {
      latitude: data.latitude,
      longitude: data.longitude,
      speed: data.speed,
      updatedAt: new Date(),
    });

    // Check ETA and send a one-time 2-minute arrival notification (WS + SMS)
    const isHeadingToPickup = job.status === JobStatus.HEADING_TO_PICKUP;
    const isInTransit = job.status === JobStatus.IN_TRANSIT;
    if (isHeadingToPickup || isInTransit) {
      const targetLat = isHeadingToPickup
        ? job.jobRequest.pickupLatitude
        : job.jobRequest.deliveryLatitude;
      const targetLng = isHeadingToPickup
        ? job.jobRequest.pickupLongitude
        : job.jobRequest.deliveryLongitude;

      if (targetLat != null && targetLng != null) {
        const distanceKm = this.haversineKm(
          data.latitude,
          data.longitude,
          Number(targetLat),
          Number(targetLng),
        );
        const effectiveSpeedKmh = data.speed && data.speed > 5 ? data.speed : 35;
        const etaMinutes = (distanceKm / effectiveSpeedKmh) * 60;
        const alertKey = `${job.id}:${isHeadingToPickup ? 'PICKUP' : 'DELIVERY'}`;

        if (etaMinutes <= 2 && !this.arrivalAlertsSent.has(alertKey)) {
          this.arrivalAlertsSent.add(alertKey);
          const roundedEta = Math.max(1, Math.round(etaMinutes));
          const destinationLabel = isHeadingToPickup
            ? job.jobRequest.pickupAddress
            : job.jobRequest.deliveryAddress;
          const message = `Your truck for Job ${job.jobNumber} is ~${roundedEta} min away from ${destinationLabel}.`;

          const alertPayload = {
            jobId: job.id,
            jobNumber: job.jobNumber,
            phase: isHeadingToPickup ? 'PICKUP' : 'DELIVERY',
            etaMinutes: roundedEta,
            distanceMeters: Math.round(distanceKm * 1000),
            message,
            timestamp: new Date().toISOString(),
          };

          this.server.to(`job_${job.id}`).emit('arrivingSoon', alertPayload);
          const customerUser = job.jobRequest.customer?.user;
          if (customerUser?.id) {
            this.server.to(`user_${customerUser.id}`).emit('arrivingSoon', alertPayload);
          }
          if (this.notificationsService && customerUser?.phone) {
            await this.notificationsService.sendSms(
              customerUser.phone,
              `Vagrova: ${message} Please get ready.`,
            );
          }
        }
      }
    }
  }

  emitJobOfferToUser(userId: string, offerPayload: Record<string, unknown>) {
    this.server.to(`user_${userId}`).emit('jobOffer', offerPayload);
  }

  emitJobStatusUpdate(jobId: string, statusPayload: Record<string, unknown>) {
    this.server.to(`job_${jobId}`).emit('jobStatusChanged', statusPayload);
  }
}
