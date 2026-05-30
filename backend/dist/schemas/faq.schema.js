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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FAQSchema = exports.FAQ = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let FAQ = class FAQ extends mongoose_2.Document {
    title;
    description;
    author;
    category;
    tags;
    difficulty;
    subject;
    upvotes;
    downvotes;
    views;
    acceptedAnswer;
};
exports.FAQ = FAQ;
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true, index: true }),
    __metadata("design:type", String)
], FAQ.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], FAQ.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true, index: true }),
    __metadata("design:type", Object)
], FAQ.prototype, "author", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], FAQ.prototype, "category", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [], index: true }),
    __metadata("design:type", Array)
], FAQ.prototype, "tags", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner', index: true }),
    __metadata("design:type", String)
], FAQ.prototype, "difficulty", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], FAQ.prototype, "subject", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId, ref: 'User' }], default: [] }),
    __metadata("design:type", Array)
], FAQ.prototype, "upvotes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId, ref: 'User' }], default: [] }),
    __metadata("design:type", Array)
], FAQ.prototype, "downvotes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], FAQ.prototype, "views", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Answer', default: null }),
    __metadata("design:type", Object)
], FAQ.prototype, "acceptedAnswer", void 0);
exports.FAQ = FAQ = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], FAQ);
exports.FAQSchema = mongoose_1.SchemaFactory.createForClass(FAQ);
exports.FAQSchema.index({ title: 'text', description: 'text' }, { weights: { title: 10, description: 3 } });
//# sourceMappingURL=faq.schema.js.map