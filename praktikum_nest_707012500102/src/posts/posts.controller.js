import {
  Bind,
  Body,
  Controller,
  Delete,
  Dependencies,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { resolve } from 'node:path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';
import { postFileOptions, validateFileSize } from './upload.config';

@Controller('posts')
@Dependencies(PostsService)
export class PostsController {
  constructor(postsService) {
    this.postsService = postsService;
  }

  // ---------- Endpoint publik ----------
  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  @Get(':id')
  @Bind(Param('id'))
  findOne(id) {
    return this.postsService.findOne(id);
  }

  @Get(':id/file')
  @Bind(Param('id'), Res())
  async showFile(id, response) {
    const post = await this.postsService.findFile(id);
    response.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(post.file_name)}"`,
    );
    return response.sendFile(resolve(post.file_path));
  }

  // ---------- Endpoint yang wajib login ----------
  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', postFileOptions))
  @Bind(Req(), Body(validationPipe(CreatePostDto)), UploadedFile())
  create(request, body, file) {
    validateFileSize(file);
    return this.postsService.create(body, request.user.sub, file);
  }

  // Dipakai ReactJS: POST /api/posts/:id dengan _method=PATCH
  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', postFileOptions))
  @Bind(Req(), Param('id'), Body(validationPipe(UpdatePostDto)), UploadedFile())
  updateFromForm(request, id, body, file) {
    validateFileSize(file);
    return this.postsService.update(id, body, request.user.sub, file);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', postFileOptions))
  @Bind(Req(), Param('id'), Body(validationPipe(UpdatePostDto)), UploadedFile())
  update(request, id, body, file) {
    validateFileSize(file);
    return this.postsService.update(id, body, request.user.sub, file);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Bind(Req(), Param('id'))
  remove(request, id) {
    return this.postsService.remove(id, request.user.sub);
  }
}
