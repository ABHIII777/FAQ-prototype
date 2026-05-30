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
exports.AnswerService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const answer_schema_1 = require("../schemas/answer.schema");
const faq_schema_1 = require("../schemas/faq.schema");
const user_service_1 = require("../user/user.service");
const notification_schema_1 = require("../schemas/notification.schema");
let AnswerService = class AnswerService {
    answerModel;
    faqModel;
    notificationModel;
    userService;
    constructor(answerModel, faqModel, notificationModel, userService) {
        this.answerModel = answerModel;
        this.faqModel = faqModel;
        this.notificationModel = notificationModel;
        this.userService = userService;
    }
    async create(faqId, createAnswerDto, userId) {
        const faq = await this.faqModel.findById(faqId).exec();
        if (!faq) {
            throw new common_1.NotFoundException('FAQ not found');
        }
        const parentId = createAnswerDto.parentId ? new mongoose_2.Types.ObjectId(createAnswerDto.parentId) : null;
        if (parentId) {
            const parentAnswer = await this.answerModel.findById(parentId).exec();
            if (!parentAnswer) {
                throw new common_1.NotFoundException('Parent answer not found');
            }
        }
        const newAnswer = new this.answerModel({
            faq: new mongoose_2.Types.ObjectId(faqId),
            description: createAnswerDto.description,
            author: new mongoose_2.Types.ObjectId(userId),
            parentId,
        });
        const saved = await newAnswer.save();
        await this.userService.updateReputation(userId, 2);
        let notifyRecipient = null;
        let notificationType = 'answer';
        if (parentId) {
            const parent = await this.answerModel.findById(parentId).exec();
            if (parent && parent.author.toString() !== userId) {
                notifyRecipient = parent.author;
                notificationType = 'reply';
            }
        }
        else {
            if (faq.author.toString() !== userId) {
                notifyRecipient = faq.author;
            }
        }
        if (notifyRecipient) {
            const notification = new this.notificationModel({
                recipient: notifyRecipient,
                sender: new mongoose_2.Types.ObjectId(userId),
                type: notificationType,
                faq: faq._id,
            });
            await notification.save();
        }
        return saved.populate('author', 'username reputation badges');
    }
    async findByFaq(faqId) {
        return this.answerModel
            .find({ faq: new mongoose_2.Types.ObjectId(faqId) })
            .populate('author', 'username reputation badges')
            .exec();
    }
    async vote(answerId, userId, voteType) {
        const answer = await this.answerModel.findById(answerId).exec();
        if (!answer) {
            throw new common_1.NotFoundException('Answer not found');
        }
        const userOid = new mongoose_2.Types.ObjectId(userId);
        const authorId = answer.author.toString();
        let upvoteIndex = answer.upvotes.findIndex(id => id.equals(userOid));
        let downvoteIndex = answer.downvotes.findIndex(id => id.equals(userOid));
        let repChange = 0;
        if (voteType === 'up') {
            if (upvoteIndex !== -1) {
                answer.upvotes.splice(upvoteIndex, 1);
                repChange -= 10;
            }
            else {
                answer.upvotes.push(userOid);
                repChange += 10;
                if (downvoteIndex !== -1) {
                    answer.downvotes.splice(downvoteIndex, 1);
                    repChange += 2;
                }
            }
        }
        else {
            if (downvoteIndex !== -1) {
                answer.downvotes.splice(downvoteIndex, 1);
                repChange += 2;
            }
            else {
                answer.downvotes.push(userOid);
                repChange -= 2;
                if (upvoteIndex !== -1) {
                    answer.upvotes.splice(upvoteIndex, 1);
                    repChange -= 10;
                }
            }
        }
        await answer.save();
        if (userId !== authorId) {
            await this.userService.updateReputation(authorId, repChange);
            if (voteType === 'up' && upvoteIndex === -1) {
                const faq = await this.faqModel.findById(answer.faq).exec();
                const notification = new this.notificationModel({
                    recipient: answer.author,
                    sender: userOid,
                    type: 'upvote',
                    faq: faq?._id,
                });
                await notification.save();
            }
        }
        return {
            upvoteCount: answer.upvotes.length,
            downvoteCount: answer.downvotes.length,
            userVote: voteType === 'up' && upvoteIndex === -1 ? 'up' : (voteType === 'down' && downvoteIndex === -1 ? 'down' : null),
        };
    }
    async accept(answerId, userId) {
        const answer = await this.answerModel.findById(answerId).exec();
        if (!answer) {
            throw new common_1.NotFoundException('Answer not found');
        }
        const faq = await this.faqModel.findById(answer.faq).exec();
        if (!faq) {
            throw new common_1.NotFoundException('Parent FAQ not found');
        }
        if (faq.author.toString() !== userId) {
            throw new common_1.ForbiddenException('Only the author of the FAQ can accept this answer');
        }
        const wasAccepted = answer.isAccepted;
        if (wasAccepted) {
            answer.isAccepted = false;
            faq.acceptedAnswer = null;
            await this.userService.updateReputation(answer.author.toString(), -15);
        }
        else {
            await this.answerModel.updateMany({ faq: faq._id, isAccepted: true }, { $set: { isAccepted: false } });
            answer.isAccepted = true;
            faq.acceptedAnswer = answer._id;
            await this.userService.updateReputation(answer.author.toString(), 15);
            if (answer.author.toString() !== userId) {
                const notification = new this.notificationModel({
                    recipient: answer.author,
                    sender: new mongoose_2.Types.ObjectId(userId),
                    type: 'accepted',
                    faq: faq._id,
                });
                await notification.save();
            }
        }
        await answer.save();
        await faq.save();
        return answer.populate('author', 'username reputation badges');
    }
    async edit(answerId, editAnswerDto, userId) {
        const answer = await this.answerModel.findById(answerId).exec();
        if (!answer) {
            throw new common_1.NotFoundException('Answer not found');
        }
        if (answer.author.toString() !== userId) {
            throw new common_1.ForbiddenException('Only the author of the answer can edit it');
        }
        answer.editHistory.push({
            description: answer.description,
            editedAt: new Date(),
        });
        answer.description = editAnswerDto.description;
        const saved = await answer.save();
        return saved.populate('author', 'username reputation badges');
    }
};
exports.AnswerService = AnswerService;
exports.AnswerService = AnswerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(answer_schema_1.Answer.name)),
    __param(1, (0, mongoose_1.InjectModel)(faq_schema_1.FAQ.name)),
    __param(2, (0, mongoose_1.InjectModel)(notification_schema_1.Notification.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        user_service_1.UserService])
], AnswerService);
//# sourceMappingURL=answer.service.js.map