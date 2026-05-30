import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification } from '../schemas/notification.schema';

@Injectable()
export class NotificationService {
  constructor(
    @InjectModel(Notification.name) private readonly notificationModel: Model<Notification>,
  ) {}

  async findForUser(userId: string): Promise<Notification[]> {
    return this.notificationModel
      .find({ recipient: new Types.ObjectId(userId) })
      .populate('sender', 'username')
      .populate('faq', 'title')
      .sort({ createdAt: -1 })
      .exec();
  }

  async markAllAsRead(userId: string): Promise<any> {
    return this.notificationModel
      .updateMany(
        { recipient: new Types.ObjectId(userId), read: false },
        { $set: { read: true } }
      )
      .exec();
  }

  async markAsRead(notificationId: string, userId: string): Promise<Notification> {
    const notification = await this.notificationModel.findById(notificationId).exec();
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.recipient.toString() !== userId) {
      throw new ForbiddenException('You cannot mark this notification as read');
    }

    notification.read = true;
    return notification.save();
  }
}
