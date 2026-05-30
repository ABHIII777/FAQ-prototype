import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { FAQ } from '../schemas/faq.schema';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UserService } from '../user/user.service';

@Injectable()
export class FaqService {
  constructor(
    @InjectModel(FAQ.name) private readonly faqModel: Model<FAQ>,
    private readonly userService: UserService,
  ) {}

  async create(createFaqDto: CreateFaqDto, userId: string): Promise<FAQ> {
    const newFaq = new this.faqModel({
      ...createFaqDto,
      author: new Types.ObjectId(userId),
    });
    
    const saved = await newFaq.save();
    // Award the user points for asking a question (+5 reputation)
    await this.userService.updateReputation(userId, 5);
    return saved;
  }

  async findOne(id: string): Promise<any> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid FAQ ID format');
    }

    const faq = await this.faqModel
      .findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true })
      .populate('author', 'username reputation badges')
      .exec();

    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }
    return faq;
  }

  async findAll(query: {
    subject?: string;
    category?: string;
    tag?: string;
    difficulty?: string;
    search?: string;
    sort?: string; // 'newest' | 'trending' | 'unanswered' | 'views'
    limit?: number;
    skip?: number;
  }): Promise<any[]> {
    const filters: any = {};

    if (query.subject) {
      filters.subject = query.subject;
    }
    if (query.category) {
      filters.category = new RegExp(`^${query.category}`, 'i'); // matches subcategories
    }
    if (query.tag) {
      filters.tags = query.tag;
    }
    if (query.difficulty) {
      filters.difficulty = query.difficulty;
    }

    // Text search filter
    if (query.search) {
      filters.$text = { $search: query.search };
    }

    const limit = query.limit || 10;
    const skip = query.skip || 0;

    // Use aggregation to allow dynamic sorting (e.g. by upvote count, answer count)
    const pipeline: any[] = [
      { $match: filters },
      // Lookup author information
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'author',
        },
      },
      { $unwind: '$author' },
      // Lookup answer counts
      {
        $lookup: {
          from: 'answers',
          localField: '_id',
          foreignField: 'faq',
          as: 'answers',
        },
      },
      {
        $addFields: {
          answerCount: { $size: '$answers' },
          upvoteCount: { $size: '$upvotes' },
          downvoteCount: { $size: '$downvotes' },
          score: {
            $subtract: [
              { $size: '$upvotes' },
              { $size: '$downvotes' },
            ],
          },
        },
      },
      // Remove answers array to keep response size small
      { $project: { answers: 0, 'author.password': 0 } },
    ];

    // Sorting logic
    const sortVal = query.sort || 'newest';
    if (sortVal === 'newest') {
      pipeline.push({ $sort: { createdAt: -1 } });
    } else if (sortVal === 'views') {
      pipeline.push({ $sort: { views: -1 } });
    } else if (sortVal === 'trending') {
      // Trending = score * 5 + views + answerCount * 10
      pipeline.push({
        $addFields: {
          trendingScore: {
            $add: [
              { $multiply: ['$score', 5] },
              '$views',
              { $multiply: ['$answerCount', 10] },
            ],
          },
        },
      });
      pipeline.push({ $sort: { trendingScore: -1 } });
    } else if (sortVal === 'unanswered') {
      pipeline.push({ $match: { answerCount: 0 } });
      pipeline.push({ $sort: { createdAt: -1 } });
    }

    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: limit });

    return this.faqModel.aggregate(pipeline).exec();
  }

  async checkDuplicates(title: string): Promise<FAQ[]> {
    // Return FAQs that match fuzzy or text indexes
    return this.faqModel
      .find(
        { $text: { $search: title } },
        { score: { $meta: 'textScore' } }
      )
      .sort({ score: { $meta: 'textScore' } })
      .limit(5)
      .populate('author', 'username')
      .exec();
  }

  async vote(faqId: string, userId: string, voteType: 'up' | 'down'): Promise<any> {
    const faq = await this.faqModel.findById(faqId).exec();
    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }

    const userOid = new Types.ObjectId(userId);
    const authorId = faq.author.toString();

    let upvoteIndex = faq.upvotes.findIndex(id => id.equals(userOid));
    let downvoteIndex = faq.downvotes.findIndex(id => id.equals(userOid));

    let repChange = 0;

    if (voteType === 'up') {
      if (upvoteIndex !== -1) {
        // Toggle off upvote
        faq.upvotes.splice(upvoteIndex, 1);
        repChange -= 10;
      } else {
        // Add upvote
        faq.upvotes.push(userOid);
        repChange += 10;
        if (downvoteIndex !== -1) {
          // Remove downvote if it exists
          faq.downvotes.splice(downvoteIndex, 1);
          repChange += 2; // refund downvote penalty
        }
      }
    } else {
      if (downvoteIndex !== -1) {
        // Toggle off downvote
        faq.downvotes.splice(downvoteIndex, 1);
        repChange += 2;
      } else {
        // Add downvote
        faq.downvotes.push(userOid);
        repChange -= 2;
        if (upvoteIndex !== -1) {
          // Remove upvote if it exists
          faq.upvotes.splice(upvoteIndex, 1);
          repChange -= 10; // lose upvote bonus
        }
      }
    }

    await faq.save();
    
    // Update FAQ author's reputation
    if (userId !== authorId) {
      await this.userService.updateReputation(authorId, repChange);
    }

    return {
      upvoteCount: faq.upvotes.length,
      downvoteCount: faq.downvotes.length,
      userVote: voteType === 'up' && upvoteIndex === -1 ? 'up' : (voteType === 'down' && downvoteIndex === -1 ? 'down' : null),
    };
  }

  async updateAcceptedAnswer(faqId: string, answerId: string | null): Promise<FAQ> {
    const faq = await this.faqModel.findById(faqId).exec();
    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }
    
    faq.acceptedAnswer = answerId ? new Types.ObjectId(answerId) : null;
    return faq.save();
  }

  // Get distinct subjects, categories, and tags for filters/tree
  async getFilterMetadata(): Promise<any> {
    const subjects = await this.faqModel.distinct('subject').exec();
    const categories = await this.faqModel.distinct('category').exec();
    const tags = await this.faqModel.distinct('tags').exec();
    return { subjects, categories, tags };
  }
}
