import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { Post } from './post.entity';
import { deleteStoredFile } from './upload.config';

@Injectable()
@Dependencies(getRepositoryToken(Post), ConfigService)
export class PostsService {
  constructor(postsRepository, config) {
    this.postsRepository = postsRepository;
    this.config = config;
  }

  // Bentuk data yang dibaca oleh ReactJS Modul 12
  toResponse(post) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: post.id,
      user_id: post.user_id,
      title: post.title,
      content: post.content,
      file_name: post.file_name,
      file_url: post.file_path ? `${appUrl}/api/posts/${post.id}/file` : null,
      created_at: post.created_at,
      updated_at: post.updated_at,
      user: post.user
        ? { id: post.user.id, name: post.user.name, email: post.user.email }
        : null,
    };
  }

  async findEntity(id) {
    const post = await this.postsRepository.findOne({
      where: { id: Number(id) },
      relations: { user: true },
    });
    if (!post) throw new NotFoundException('Post tidak ditemukan');
    return post;
  }

  async findOwnedPost(id, userId) {
    const post = await this.findEntity(id);
    if (post.user_id !== Number(userId)) {
      throw new ForbiddenException('Anda tidak memiliki izin untuk mengubah post ini');
    }
    return post;
  }

  async findAll() {
    const posts = await this.postsRepository.find({
      relations: { user: true },
      order: { created_at: 'DESC' },
    });
    return posts.map((post) => this.toResponse(post));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, userId, file) {
    const post = await this.postsRepository.save(
      this.postsRepository.create({
        title: data.title,
        content: data.content,
        user_id: Number(userId),
        file_name: file ? file.originalname : null,
        file_path: file ? file.path : null,
      }),
    );
    return this.findOne(post.id);
  }

  async update(id, data, userId, file) {
    let post;
    try {
      post = await this.findOwnedPost(id, userId);
    } catch (error) {
      deleteStoredFile(file?.path); // buang file jika request ditolak
      throw error;
    }

    if (data.title !== undefined) post.title = data.title;
    if (data.content !== undefined) post.content = data.content;

    if (file) {
      deleteStoredFile(post.file_path); // ganti lampiran lama
      post.file_name = file.originalname;
      post.file_path = file.path;
    } else if (data.remove_file === '1') {
      deleteStoredFile(post.file_path); // hapus lampiran
      post.file_name = null;
      post.file_path = null;
    }

    await this.postsRepository.save(post);
    return this.findOne(post.id);
  }

  async remove(id, userId) {
    const post = await this.findOwnedPost(id, userId);
    deleteStoredFile(post.file_path);
    await this.postsRepository.remove(post);
    return { message: 'Post berhasil dihapus' };
  }

  async findFile(id) {
    const post = await this.findEntity(id);
    if (!post.file_path || !existsSync(post.file_path)) {
      throw new NotFoundException('File lampiran tidak ditemukan');
    }
    return post;
  }
}
