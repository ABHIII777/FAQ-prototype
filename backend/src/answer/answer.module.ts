import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Answer, AnswerSchema } from '../schemas/answer.schema';
import { AnswerService } from './answer.service';
import { AnswerController } from './answer.controller';
import { UserModule } from '../user/user.module';
import { FaqModule } from '../faq/faq.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Answer.name, schema: AnswerSchema }]),
    UserModule,
    FaqModule,
    NotificationModule,
  ],
  providers: [AnswerService],
  controllers: [AnswerController],
  exports: [AnswerService],
})
export class AnswerModule {}
