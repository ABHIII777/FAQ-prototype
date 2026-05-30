import { Model } from 'mongoose';
import { Answer } from '../schemas/answer.schema';
import { FAQ } from '../schemas/faq.schema';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { EditAnswerDto } from './dto/edit-answer.dto';
import { UserService } from '../user/user.service';
import { Notification } from '../schemas/notification.schema';
export declare class AnswerService {
    private readonly answerModel;
    private readonly faqModel;
    private readonly notificationModel;
    private readonly userService;
    constructor(answerModel: Model<Answer>, faqModel: Model<FAQ>, notificationModel: Model<Notification>, userService: UserService);
    create(faqId: string, createAnswerDto: CreateAnswerDto, userId: string): Promise<Answer>;
    findByFaq(faqId: string): Promise<Answer[]>;
    vote(answerId: string, userId: string, voteType: 'up' | 'down'): Promise<any>;
    accept(answerId: string, userId: string): Promise<Answer>;
    edit(answerId: string, editAnswerDto: EditAnswerDto, userId: string): Promise<Answer>;
}
