import { Model } from 'mongoose';
import { Notification } from '../schemas/notification.schema';
export declare class NotificationService {
    private readonly notificationModel;
    constructor(notificationModel: Model<Notification>);
    findForUser(userId: string): Promise<Notification[]>;
    markAllAsRead(userId: string): Promise<any>;
    markAsRead(notificationId: string, userId: string): Promise<Notification>;
}
