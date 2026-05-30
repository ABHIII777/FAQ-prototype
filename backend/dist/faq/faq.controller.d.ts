import { FaqService } from './faq.service';
import { CreateFaqDto } from './dto/create-faq.dto';
import { CheckDuplicateDto } from './dto/check-duplicate.dto';
export declare class FaqController {
    private readonly faqService;
    constructor(faqService: FaqService);
    create(createFaqDto: CreateFaqDto, req: any): Promise<import("../schemas/faq.schema").FAQ>;
    findAll(subject?: string, category?: string, tag?: string, difficulty?: string, search?: string, sort?: string, limit?: string, skip?: string): Promise<any[]>;
    getFilterMetadata(): Promise<any>;
    checkDuplicate(checkDuplicateDto: CheckDuplicateDto): Promise<import("../schemas/faq.schema").FAQ[]>;
    findOne(id: string): Promise<any>;
    vote(id: string, type: 'up' | 'down', req: any): Promise<any>;
}
