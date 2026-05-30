"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaqService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const faq_schema_1 = require("../schemas/faq.schema");
const user_service_1 = require("../user/user.service");
let FaqService = class FaqService {
    faqModel;
    userService;
    constructor(faqModel, userService) {
        this.faqModel = faqModel;
        this.userService = userService;
    }
    async create(createFaqDto, userId) {
        const newFaq = new this.faqModel({
            ...createFaqDto,
            author: new mongoose_2.Types.ObjectId(userId),
        });
        const saved = await newFaq.save();
        await this.userService.updateReputation(userId, 5);
        return saved;
    }
    async findOne(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid FAQ ID format');
        }
        const faq = await this.faqModel
            .findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true })
            .populate('author', 'username reputation badges')
            .exec();
        if (!faq) {
            throw new common_1.NotFoundException('FAQ not found');
        }
        return faq;
    }
    async findAll(query) {
        const filters = {};
        if (query.subject) {
            filters.subject = query.subject;
        }
        if (query.category) {
            filters.category = new RegExp(`^${query.category}`, 'i');
        }
        if (query.tag) {
            filters.tags = query.tag;
        }
        if (query.difficulty) {
            filters.difficulty = query.difficulty;
        }
        if (query.search) {
            filters.$text = { $search: query.search };
        }
        const limit = query.limit || 10;
        const skip = query.skip || 0;
        const pipeline = [
            { $match: filters },
            {
                $lookup: {
                    from: 'users',
                    localField: 'author',
                    foreignField: '_id',
                    as: 'author',
                },
            },
            { $unwind: '$author' },
            {
                $lookup: {
                    from: 'answers',
                    localField: '_id',
                    foreignField: 'faq',
                    as: 'answers',
                },
            },
            {
                $addFields: {
                    answerCount: { $size: '$answers' },
                    upvoteCount: { $size: '$upvotes' },
                    downvoteCount: { $size: '$downvotes' },
                    score: {
                        $subtract: [
                            { $size: '$upvotes' },
                            { $size: '$downvotes' },
                        ],
                    },
                },
            },
            { $project: { answers: 0, 'author.password': 0 } },
        ];
        const sortVal = query.sort || 'newest';
        if (sortVal === 'newest') {
            pipeline.push({ $sort: { createdAt: -1 } });
        }
        else if (sortVal === 'views') {
            pipeline.push({ $sort: { views: -1 } });
        }
        else if (sortVal === 'trending') {
            pipeline.push({
                $addFields: {
                    trendingScore: {
                        $add: [
                            { $multiply: ['$score', 5] },
                            '$views',
                            { $multiply: ['$answerCount', 10] },
                        ],
                    },
                },
            });
            pipeline.push({ $sort: { trendingScore: -1 } });
        }
        else if (sortVal === 'unanswered') {
            pipeline.push({ $match: { answerCount: 0 } });
            pipeline.push({ $sort: { createdAt: -1 } });
        }
        pipeline.push({ $skip: skip });
        pipeline.push({ $limit: limit });
        return this.faqModel.aggregate(pipeline).exec();
    }
    async checkDuplicates(title) {
        return this.faqModel
            .find({ $text: { $search: title } }, { score: { $meta: 'textScore' } })
            .sort({ score: { $meta: 'textScore' } })
            .limit(5)
            .populate('author', 'username')
            .exec();
    }
    async vote(faqId, userId, voteType) {
        const faq = await this.faqModel.findById(faqId).exec();
        if (!faq) {
            throw new common_1.NotFoundException('FAQ not found');
        }
        const userOid = new mongoose_2.Types.ObjectId(userId);
        const authorId = faq.author.toString();
        let upvoteIndex = faq.upvotes.findIndex(id => id.equals(userOid));
        let downvoteIndex = faq.downvotes.findIndex(id => id.equals(userOid));
        let repChange = 0;
        if (voteType === 'up') {
            if (upvoteIndex !== -1) {
                faq.upvotes.splice(upvoteIndex, 1);
                repChange -= 10;
            }
            else {
                faq.upvotes.push(userOid);
                repChange += 10;
                if (downvoteIndex !== -1) {
                    faq.downvotes.splice(downvoteIndex, 1);
                    repChange += 2;
                }
            }
        }
        else {
            if (downvoteIndex !== -1) {
                faq.downvotes.splice(downvoteIndex, 1);
                repChange += 2;
            }
            else {
                faq.downvotes.push(userOid);
                repChange -= 2;
                if (upvoteIndex !== -1) {
                    faq.upvotes.splice(upvoteIndex, 1);
                    repChange -= 10;
                }
            }
        }
        await faq.save();
        if (userId !== authorId) {
            await this.userService.updateReputation(authorId, repChange);
        }
        return {
            upvoteCount: faq.upvotes.length,
            downvoteCount: faq.downvotes.length,
            userVote: voteType === 'up' && upvoteIndex === -1 ? 'up' : (voteType === 'down' && downvoteIndex === -1 ? 'down' : null),
        };
    }
    async updateAcceptedAnswer(faqId, answerId) {
        const faq = await this.faqModel.findById(faqId).exec();
        if (!faq) {
            throw new common_1.NotFoundException('FAQ not found');
        }
        faq.acceptedAnswer = answerId ? new mongoose_2.Types.ObjectId(answerId) : null;
        return faq.save();
    }
    async getFilterMetadata() {
        const subjects = await this.faqModel.distinct('subject').exec();
        const categories = await this.faqModel.distinct('category').exec();
        const tags = await this.faqModel.distinct('tags').exec();
        return { subjects, categories, tags };
    }
};
exports.FaqService = FaqService;
exports.FaqService = FaqService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(faq_schema_1.FAQ.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        user_service_1.UserService])
], FaqService);
//# sourceMappingURL=faq.service.js.map