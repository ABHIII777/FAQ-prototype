import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';

@Schema({ timestamps: true })
export class FAQ extends Document {
  @Prop({ required: true, trim: true, index: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  author: Types.ObjectId | User;

  @Prop({ required: true, index: true })
  category: string; // e.g. "Programming/React"

  @Prop({ type: [String], default: [], index: true })
  tags: string[];

  @Prop({ required: true, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner', index: true })
  difficulty: string;

  @Prop({ required: true, index: true })
  subject: string; // e.g. "Web Development" or "Data Structures"

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  upvotes: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  downvotes: Types.ObjectId[];

  @Prop({ default: 0 })
  views: number;

  @Prop({ type: Types.ObjectId, ref: 'Answer', default: null })
  acceptedAnswer: Types.ObjectId | null;
}

export const FAQSchema = SchemaFactory.createForClass(FAQ);

// Create compound text index for searching
FAQSchema.index({ title: 'text', description: 'text' }, { weights: { title: 10, description: 3 } });
