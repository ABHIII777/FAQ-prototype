import { Model, Types } from 'mongoose';
import { User } from '../schemas/user.schema';
export declare class UserService {
    private userModel;
    constructor(userModel: Model<User>);
    create(username: string, email: string, passwordHash: string): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User>;
    findByUsername(username: string): Promise<User | null>;
    updateReputation(userId: string | Types.ObjectId, points: number): Promise<User>;
    getLeaderboard(limit?: number): Promise<User[]>;
    toggleSaveFaq(userId: string, faqId: string): Promise<User>;
    getSavedFaqs(userId: string): Promise<Types.ObjectId[]>;
}
