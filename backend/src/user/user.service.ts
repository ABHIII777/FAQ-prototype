import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../schemas/user.schema';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(username: string, email: string, passwordHash: string): Promise<User> {
    const newUser = new this.userModel({
      username,
      email,
      password: passwordHash,
    });
    return newUser.save();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).select('+password').exec();
  }

  async findById(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userModel.findOne({ username }).exec();
  }

  async updateReputation(userId: string | Types.ObjectId, points: number): Promise<User> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.reputation += points;
    if (user.reputation < 0) user.reputation = 0; // Reputation cannot fall below 0.

    // Recalculate badges based on reputation and contributions
    const currentBadges = new Set(user.badges);

    if (user.reputation >= 100) {
      currentBadges.add('Scholar');
    }
    if (user.reputation >= 300) {
      currentBadges.add('Expert');
    }
    if (user.reputation >= 500) {
      currentBadges.add('Legend');
    }

    user.badges = Array.from(currentBadges);
    await user.save();
    return user;
  }

  async getLeaderboard(limit = 10): Promise<User[]> {
    return this.userModel.find().sort({ reputation: -1 }).limit(limit).exec();
  }

  async toggleSaveFaq(userId: string, faqId: string): Promise<User> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const faqOid = new Types.ObjectId(faqId);
    const index = user.savedFaqs.findIndex(id => id.equals(faqOid));

    if (index === -1) {
      user.savedFaqs.push(faqOid);
    } else {
      user.savedFaqs.splice(index, 1);
    }

    await user.save();
    return user;
  }

  async getSavedFaqs(userId: string): Promise<Types.ObjectId[]> {
    const user = await this.userModel.findById(userId).populate('savedFaqs').exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user.savedFaqs;
  }
}
