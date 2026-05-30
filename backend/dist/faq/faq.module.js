"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaqModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const faq_schema_1 = require("../schemas/faq.schema");
const faq_service_1 = require("./faq.service");
const faq_controller_1 = require("./faq.controller");
const user_module_1 = require("../user/user.module");
let FaqModule = class FaqModule {
};
exports.FaqModule = FaqModule;
exports.FaqModule = FaqModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([{ name: faq_schema_1.FAQ.name, schema: faq_schema_1.FAQSchema }]),
            user_module_1.UserModule,
        ],
        providers: [faq_service_1.FaqService],
        controllers: [faq_controller_1.FaqController],
        exports: [faq_service_1.FaqService, mongoose_1.MongooseModule],
    })
], FaqModule);
//# sourceMappingURL=faq.module.js.map