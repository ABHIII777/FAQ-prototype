import { Model } from 'mongoose';
import { FAQ } from '../schemas/faq.schema';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UserService } from '../user/user.service';
export declare class FaqService {
    private readonly faqModel;
    private readonly userService;
    constructor(faqModel: Model<FAQ>, userService: UserService);
    create(createFaqDto: CreateFaqDto, userId: string): Promise<FAQ>;
    findOne(id: string): Promise<any>;
    findAll(query: {
        subject?: string;
        category?: string;
        tag?: string;
        difficulty?: string;
        search?: string;
        sort?: string;
        limit?: number;
        skip?: number;
    }): Promise<any[]>;
    checkDuplicates(title: string): Promise<FAQ[]>;
    vote(faqId: string, userId: string, voteType: 'up' | 'down'): Promise<any>;
    updateAcceptedAnswer(faqId: string, answerId: string | null): Promise<FAQ>;
    getFilterMetadata(): Promise<any>;
}
