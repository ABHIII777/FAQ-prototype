import { AnswerService } from './answer.service';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { EditAnswerDto } from './dto/edit-answer.dto';
export declare class AnswerController {
    private readonly answerService;
    constructor(answerService: AnswerService);
    create(faqId: string, createAnswerDto: CreateAnswerDto, req: any): Promise<import("../schemas/answer.schema").Answer>;
    findByFaq(faqId: string): Promise<import("../schemas/answer.schema").Answer[]>;
    vote(id: string, type: 'up' | 'down', req: any): Promise<any>;
    accept(id: string, req: any): Promise<import("../schemas/answer.schema").Answer>;
    edit(id: string, editAnswerDto: EditAnswerDto, req: any): Promise<import("../schemas/answer.schema").Answer>;
}
