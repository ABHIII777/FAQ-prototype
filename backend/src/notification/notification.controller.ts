import { Controller, Get, Post, Patch, Param, UseGuards, Req } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async getNotifications(@Req() req) {
    return this.notificationService.findForUser(req.user.userId);
  }

  @Post('read-all')
  async readAll(@Req() req) {
    return this.notificationService.markAllAsRead(req.user.userId);
  }

  @Patch(':id/read')
  async readOne(@Param('id') id: string, @Req() req) {
    return this.notificationService.markAsRead(id, req.user.userId);
  }
}
