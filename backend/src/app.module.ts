import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { FaqModule } from './faq/faq.module';
import { AnswerModule } from './answer/answer.module';
import { NotificationModule } from './notification/notification.module';

@Module({
  imports: [
    // Load config from .env file
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Connect to MongoDB
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI') || 'mongodb://localhost:27017/faq-prototype',
      }),
    }),
    AuthModule,
    UserModule,
    FaqModule,
    AnswerModule,
    NotificationModule,
  ],
})
export class AppModule {}
