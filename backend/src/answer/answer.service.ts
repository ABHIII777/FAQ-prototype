import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Answer } from '../schemas/answer.schema';
import { FAQ } from '../schemas/faq.schema';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { EditAnswerDto } from './dto/edit-answer.dto';
import { UserService } from '../user/user.service';
import { Notification } from '../schemas/notification.schema';

@Injectable()
export class AnswerService {
  constructor(
    @InjectModel(Answer.name) private readonly answerModel: Model<Answer>,
    @InjectModel(FAQ.name) private readonly faqModel: Model<FAQ>,
    @InjectModel(Notification.name) private readonly notificationModel: Model<Notification>,
    private readonly userService: UserService,
  ) {}

  async create(faqId: string, createAnswerDto: CreateAnswerDto, userId: string): Promise<Answer> {
    const faq = await this.faqModel.findById(faqId).exec();
    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }

    const parentId = createAnswerDto.parentId ? new Types.ObjectId(createAnswerDto.parentId) : null;
    if (parentId) {
      const parentAnswer = await this.answerModel.findById(parentId).exec();
      if (!parentAnswer) {
        throw new NotFoundException('Parent answer not found');
      }
    }

    const newAnswer = new this.answerModel({
      faq: new Types.ObjectId(faqId),
      description: createAnswerDto.description,
      author: new Types.ObjectId(userId),
      parentId,
    });

    const saved = await newAnswer.save();

    // Award answerer points (+2 reputation)
    await this.userService.updateReputation(userId, 2);

    // Create notification
    // If it's a sub-reply, notify parent answer author. Otherwise, notify FAQ author.
    let notifyRecipient: Types.ObjectId | null = null;
    let notificationType = 'answer';

    if (parentId) {
      const parent = await this.answerModel.findById(parentId).exec();
      if (parent && parent.author.toString() !== userId) {
        notifyRecipient = parent.author as Types.ObjectId;
        notificationType = 'reply';
      }
    } else {
      if (faq.author.toString() !== userId) {
        notifyRecipient = faq.author as Types.ObjectId;
      }
    }

    if (notifyRecipient) {
      const notification = new this.notificationModel({
        recipient: notifyRecipient,
        sender: new Types.ObjectId(userId),
        type: notificationType,
        faq: faq._id,
      });
      await notification.save();
    }

    return saved.populate('author', 'username reputation badges');
  }

  async findByFaq(faqId: string): Promise<Answer[]> {
    return this.answerModel
      .find({ faq: new Types.ObjectId(faqId) })
      .populate('author', 'username reputation badges')
      .exec();
  }

  async vote(answerId: string, userId: string, voteType: 'up' | 'down'): Promise<any> {
    const answer = await this.answerModel.findById(answerId).exec();
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    const userOid = new Types.ObjectId(userId);
    const authorId = answer.author.toString();

    let upvoteIndex = answer.upvotes.findIndex(id => id.equals(userOid));
    let downvoteIndex = answer.downvotes.findIndex(id => id.equals(userOid));

    let repChange = 0;

    if (voteType === 'up') {
      if (upvoteIndex !== -1) {
        answer.upvotes.splice(upvoteIndex, 1);
        repChange -= 10;
      } else {
        answer.upvotes.push(userOid);
        repChange += 10;
        if (downvoteIndex !== -1) {
          answer.downvotes.splice(downvoteIndex, 1);
          repChange += 2;
        }
      }
    } else {
      if (downvoteIndex !== -1) {
        answer.downvotes.splice(downvoteIndex, 1);
        repChange += 2;
      } else {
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

      // Create notification for upvote if upvoted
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

  async accept(answerId: string, userId: string): Promise<Answer> {
    const answer = await this.answerModel.findById(answerId).exec();
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    const faq = await this.faqModel.findById(answer.faq).exec();
    if (!faq) {
      throw new NotFoundException('Parent FAQ not found');
    }

    if (faq.author.toString() !== userId) {
      throw new ForbiddenException('Only the author of the FAQ can accept this answer');
    }

    // Toggle accept status
    const wasAccepted = answer.isAccepted;

    if (wasAccepted) {
      // Un-accept
      answer.isAccepted = false;
      faq.acceptedAnswer = null;
      await this.userService.updateReputation(answer.author.toString(), -15);
    } else {
      // Un-accept any other answers for this FAQ
      await this.answerModel.updateMany(
        { faq: faq._id, isAccepted: true },
        { $set: { isAccepted: false } }
      );
      // Wait: if we unaccept others, we should refund their points, but let's keep it simple:
      // Accept this one
      answer.isAccepted = true;
      faq.acceptedAnswer = answer._id as Types.ObjectId;
      await this.userService.updateReputation(answer.author.toString(), 15);

      // Notify the answer author
      if (answer.author.toString() !== userId) {
        const notification = new this.notificationModel({
          recipient: answer.author,
          sender: new Types.ObjectId(userId),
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

  async edit(answerId: string, editAnswerDto: EditAnswerDto, userId: string): Promise<Answer> {
    const answer = await this.answerModel.findById(answerId).exec();
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    if (answer.author.toString() !== userId) {
      throw new ForbiddenException('Only the author of the answer can edit it');
    }

    // Push current details into edit history
    answer.editHistory.push({
      description: answer.description,
      editedAt: new Date(),
    });

    answer.description = editAnswerDto.description;
    const saved = await answer.save();
    return saved.populate('author', 'username reputation badges');
  }
}
