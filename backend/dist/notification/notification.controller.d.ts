import { NotificationService } from './notification.service';
export declare class NotificationController {
    private readonly notificationService;
    constructor(notificationService: NotificationService);
    getNotifications(req: any): Promise<import("../schemas/notification.schema").Notification[]>;
    readAll(req: any): Promise<any>;
    readOne(id: string, req: any): Promise<import("../schemas/notification.schema").Notification>;
}
