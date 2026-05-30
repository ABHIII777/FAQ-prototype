import { Controller, Get, Post, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { FaqService } from './faq.service';
import { CreateFaqDto } from './dto/create-faq.dto';
import { CheckDuplicateDto } from './dto/check-duplicate.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('faqs')
export class FaqController {
  constructor(private readonly faqService: FaqService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() createFaqDto: CreateFaqDto, @Req() req) {
    return this.faqService.create(createFaqDto, req.user.userId);
  }

  @Get()
  async findAll(
    @Query('subject') subject?: string,
    @Query('category') category?: string,
    @Query('tag') tag?: string,
    @Query('difficulty') difficulty?: string,
    @Query('search') search?: string,
    @Query('sort') sort?: string,
    @Query('limit') limit?: string,
    @Query('skip') skip?: string,
  ) {
    const lim = limit ? parseInt(limit, 10) : 10;
    const skp = skip ? parseInt(skip, 10) : 0;
    return this.faqService.findAll({
      subject,
      category,
      tag,
      difficulty,
      search,
      sort,
      limit: lim,
      skip: skp,
    });
  }

  @Get('metadata')
  async getFilterMetadata() {
    return this.faqService.getFilterMetadata();
  }

  @Post('check-duplicate')
  async checkDuplicate(@Body() checkDuplicateDto: CheckDuplicateDto) {
    return this.faqService.checkDuplicates(checkDuplicateDto.title);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.faqService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/vote')
  async vote(
    @Param('id') id: string,
    @Body('type') type: 'up' | 'down',
    @Req() req,
  ) {
    return this.faqService.vote(id, req.user.userId, type);
  }
}
