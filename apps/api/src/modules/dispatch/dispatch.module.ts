import { Module } from '@nestjs/common';
import { DispatchService } from './dispatch.service';
import { DispatchController } from './dispatch.controller';
import { TrackingModule } from '@/modules/tracking/tracking.module';
import { NotificationsModule } from '@/modules/notifications/notifications.module';

@Module({
  imports: [TrackingModule, NotificationsModule],
  controllers: [DispatchController],
  providers: [DispatchService],
  exports: [DispatchService],
})
export class DispatchModule {}

