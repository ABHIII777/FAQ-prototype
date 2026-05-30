import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FAQ, FAQSchema } from '../schemas/faq.schema';
import { FaqService } from './faq.service';
import { FaqController } from './faq.controller';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: FAQ.name, schema: FAQSchema }]),
    UserModule,
  ],
  providers: [FaqService],
  controllers: [FaqController],
  exports: [FaqService, MongooseModule],
})
export class FaqModule {}
