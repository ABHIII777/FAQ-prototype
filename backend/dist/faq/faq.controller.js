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
exports.FaqController = void 0;
const common_1 = require("@nestjs/common");
const faq_service_1 = require("./faq.service");
const create_faq_dto_1 = require("./dto/create-faq.dto");
const check_duplicate_dto_1 = require("./dto/check-duplicate.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let FaqController = class FaqController {
    faqService;
    constructor(faqService) {
        this.faqService = faqService;
    }
    async create(createFaqDto, req) {
        return this.faqService.create(createFaqDto, req.user.userId);
    }
    async findAll(subject, category, tag, difficulty, search, sort, limit, skip) {
        const lim = limit ? parseInt(limit, 10) : 10;
        const skp = skip ? parseInt(skip, 10) : 0;
        return this.faqService.findAll({
            subject,
            category,
            tag,
            difficulty,
            search,
            sort,
            limit: lim,
            skip: skp,
        });
    }
    async getFilterMetadata() {
        return this.faqService.getFilterMetadata();
    }
    async checkDuplicate(checkDuplicateDto) {
        return this.faqService.checkDuplicates(checkDuplicateDto.title);
    }
    async findOne(id) {
        return this.faqService.findOne(id);
    }
    async vote(id, type, req) {
        return this.faqService.vote(id, req.user.userId, type);
    }
};
exports.FaqController = FaqController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_faq_dto_1.CreateFaqDto, Object]),
    __metadata("design:returntype", Promise)
], FaqController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('subject')),
    __param(1, (0, common_1.Query)('category')),
    __param(2, (0, common_1.Query)('tag')),
    __param(3, (0, common_1.Query)('difficulty')),
    __param(4, (0, common_1.Query)('search')),
    __param(5, (0, common_1.Query)('sort')),
    __param(6, (0, common_1.Query)('limit')),
    __param(7, (0, common_1.Query)('skip')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], FaqController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('metadata'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FaqController.prototype, "getFilterMetadata", null);
__decorate([
    (0, common_1.Post)('check-duplicate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [check_duplicate_dto_1.CheckDuplicateDto]),
    __metadata("design:returntype", Promise)
], FaqController.prototype, "checkDuplicate", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FaqController.prototype, "findOne", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(':id/vote'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('type')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], FaqController.prototype, "vote", null);
exports.FaqController = FaqController = __decorate([
    (0, common_1.Controller)('faqs'),
    __metadata("design:paramtypes", [faq_service_1.FaqService])
], FaqController);
//# sourceMappingURL=faq.controller.js.map