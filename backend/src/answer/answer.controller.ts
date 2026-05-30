import { Controller, Get, Post, Body, Param, Patch, UseGuards, Req } from '@nestjs/common';
import { AnswerService } from './answer.service';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { EditAnswerDto } from './dto/edit-answer.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
export class AnswerController {
  constructor(private readonly answerService: AnswerService) {}

  @UseGuards(JwtAuthGuard)
  @Post('faqs/:faqId/answers')
  async create(
    @Param('faqId') faqId: string,
    @Body() createAnswerDto: CreateAnswerDto,
    @Req() req,
  ) {
    return this.answerService.create(faqId, createAnswerDto, req.user.userId);
  }

  @Get('faqs/:faqId/answers')
  async findByFaq(@Param('faqId') faqId: string) {
    return this.answerService.findByFaq(faqId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('answers/:id/vote')
  async vote(
    @Param('id') id: string,
    @Body('type') type: 'up' | 'down',
    @Req() req,
  ) {
    return this.answerService.vote(id, req.user.userId, type);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('answers/:id/accept')
  async accept(@Param('id') id: string, @Req() req) {
    return this.answerService.accept(id, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('answers/:id')
  async edit(
    @Param('id') id: string,
    @Body() editAnswerDto: EditAnswerDto,
    @Req() req,
  ) {
    return this.answerService.edit(id, editAnswerDto, req.user.userId);
  }
}
