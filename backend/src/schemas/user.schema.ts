import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true, index: true, trim: true })
  username: string;

  @Prop({ required: true, unique: true, index: true, trim: true, lowercase: true })
  email: string;

  @Prop({ required: true, select: false })
  password?: string;

  @Prop({ default: 0 })
  reputation: number;

  @Prop({ type: [String], default: [] })
  badges: string[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'FAQ' }], default: [] })
  savedFaqs: Types.ObjectId[];
}

export const UserSchema = SchemaFactory.createForClass(User);
