import { UserService } from './user.service';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    getLeaderboard(limit?: string): Promise<import("../schemas/user.schema").User[]>;
    getProfile(req: any): Promise<import("../schemas/user.schema").User>;
    toggleSaveFaq(req: any, faqId: string): Promise<import("../schemas/user.schema").User>;
    getSavedFaqs(req: any): Promise<import("mongoose").Types.ObjectId[]>;
}
