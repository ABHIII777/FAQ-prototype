import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';
import { FAQ } from './faq.schema';

@Schema()
export class EditRecord {
  @Prop({ required: true })
  description: string;

  @Prop({ default: Date.now })
  editedAt: Date;
}

@Schema({ timestamps: true })
export class Answer extends Document {
  @Prop({ type: Types.ObjectId, ref: 'FAQ', required: true, index: true })
  faq: Types.ObjectId | FAQ;

  @Prop({ required: true })
  description: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  author: Types.ObjectId | User;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  upvotes: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  downvotes: Types.ObjectId[];

  @Prop({ default: false, index: true })
  isAccepted: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Answer', default: null, index: true })
  parentId: Types.ObjectId | null; // Null if it's a top-level answer, otherwise refers to the parent answer for threaded replies.

  @Prop({ type: [EditRecord], default: [] })
  editHistory: EditRecord[];
}

export const AnswerSchema = SchemaFactory.createForClass(Answer);
