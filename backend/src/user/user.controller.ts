import { Controller, Get, UseGuards, Req, Post, Param, Query } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('leaderboard')
  async getLeaderboard(@Query('limit') limit?: string) {
    const lim = limit ? parseInt(limit, 10) : 10;
    return this.userService.getLeaderboard(lim);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Req() req) {
    return this.userService.findById(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('save/:faqId')
  async toggleSaveFaq(@Req() req, @Param('faqId') faqId: string) {
    return this.userService.toggleSaveFaq(req.user.userId, faqId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('saved')
  async getSavedFaqs(@Req() req) {
    return this.userService.getSavedFaqs(req.user.userId);
  }
}
