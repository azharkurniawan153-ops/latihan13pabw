# Panduan Praktikum Modul 13: REST API Blog dengan NestJS

## A. Cara cepat (menjalankan proyek yang sudah jadi)

1. Pasang Node.js 24 LTS dan XAMPP.
2. Ekstrak zip, ganti nama folder `praktikum_nest_nim` sesuai NIM Anda (ubah juga `name` di `package.json`).
3. Start **Apache** dan **MySQL** di XAMPP, lalu buat database `blog_nest` di phpMyAdmin.
4. Di terminal, dari dalam folder proyek:

```bash
npm install
copy .env.example .env      # Git Bash / macOS / Linux: cp .env.example .env
npm run start:dev
```

5. Buka http://localhost:3000/api/posts. Hasil awal: `[]`.
6. Buka terminal kedua untuk ReactJS (folder `praktikum_react_nim`, sejajar dengan folder NestJS):

```bash
cd ../praktikum_react_nim
npm install
npm run dev
```

7. Buka http://localhost:5173, klik **Register**, lalu login.

## B. Mengerjakan dari nol (Langkah 1-37 sesuai modul)

### Langkah 1 - Pasang Node.js

Unduh Node.js 24.x LTS (Windows Installer .msi) dari https://nodejs.org/en/download, lalu klik Next sampai selesai. Biarkan **Add to PATH** aktif.

### Langkah 2 - Periksa versi dan pasang NestJS CLI

```bash
node --version
npm --version
npm install -g @nestjs/cli
nest --version
```

### Langkah 3 - Buat proyek

```bash
nest new praktikum_nest_nim --language js
```

Pilih **npm**, **No** untuk @nestjs/observe, dan **ESM**. Lalu:

```bash
cd praktikum_nest_nim
code .
npm run start:dev
```

http://localhost:3000 menampilkan `Hello World!`.

### Langkah 4 - Pasang paket

Hentikan server (Ctrl + C), lalu:

```bash
npm install @nestjs/typeorm typeorm mysql2 @nestjs/config class-validator class-transformer bcryptjs @nestjs/jwt multer
npm install -D @babel/plugin-transform-class-properties
```

Baris kedua tidak ada di modul. Paket itu dipanggil oleh konfigurasi Babel di Langkah 5, jadi lebih aman dipasang langsung.

### Langkah 5 - Atur babel.config.json

Buka `babel.config.json`, isi dengan:

```json
{
  "presets": [["@babel/preset-env", { "modules": "commonjs" }]],
  "plugins": [
    ["@babel/plugin-proposal-decorators", { "version": "legacy" }],
    ["@babel/plugin-transform-class-properties", { "loose": true }],
    "@babel/plugin-transform-runtime"
  ]
}
```

Tanpa pengaturan ini, decorator (`@...`) tidak bisa dibaca.

### Langkah 6 - Buat database

1. Buka XAMPP Control Panel, klik **Start** pada Apache dan MySQL.
2. Buka http://localhost/phpmyadmin, klik **New**, isi `blog_nest`, klik **Create**.

Tabel tidak perlu dibuat manual.

### Langkah 7 - Buat berkas .env (sejajar package.json)

Buka `.env`, isi dengan:

```ini
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=blog_nest

JWT_SECRET=ganti_dengan_teks_rahasia_yang_panjang
JWT_EXPIRES_IN=1h

APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

Isi `DB_PASSWORD` jika MySQL Anda memakai password. Di folder `praktikum_nest_nim` tersedia `.env.example`; salin menjadi `.env`.

### Langkah 8 - Susun folder src

Hapus `app.controller.js`, `app.controller.spec.js`, dan `app.service.js`. Hapus juga folder `test` karena isinya menguji halaman Hello World yang sudah tidak ada. Lalu buat berkas kosong berikut:

```text
src/
  auth/    dto/login.dto.js, dto/register.dto.js, auth.controller.js, auth.module.js,
           auth.service.js, jwt-auth.guard.js, token-blacklist.js
  common/  validation.pipe.js
  posts/   dto/create-post.dto.js, dto/update-post.dto.js, post.entity.js,
           posts.controller.js, posts.module.js, posts.service.js, upload.config.js
  users/   user.entity.js, users.module.js, users.service.js
  app.module.js
  main.js
```

### Langkah 9 - main.js: prefix /api dan CORS

Buka `src/main.js`, isi dengan:

```js
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Semua endpoint diawali /api, sama seperti Laravel
  app.setGlobalPrefix('api');

  // Mengizinkan ReactJS (localhost:5173) mengakses API
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  await app.listen(process.env.PORT || 3000);
}
bootstrap();
```

### Langkah 10 - app.module.js: koneksi database

Buka `src/app.module.js`, isi dengan:

```js
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { PostsModule } from './posts/posts.module';

@Module({
  imports: [
    // Membaca berkas .env
    ConfigModule.forRoot({ isGlobal: true }),

    // Koneksi ke database MySQL/MariaDB XAMPP
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config) => ({
        type: 'mariadb',
        host: config.get('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: true, // tabel dibuat otomatis dari entity
      }),
    }),

    AuthModule,
    PostsModule,
  ],
})
export class AppModule {}
```

### Langkah 11 - Entity User

Buka `src/users/user.entity.js`, isi dengan:

```js
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Post } from '../posts/post.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 100 })
  name;

  @Column({ type: 'varchar', length: 150, unique: true })
  email;

  @Column({ type: 'varchar', length: 255 })
  password;

  @OneToMany(() => Post, (post) => post.user)
  posts;
}
```

### Langkah 12 - Entity Post

Buka `src/posts/post.entity.js`, isi dengan:

```js
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 200 })
  title;

  @Column({ type: 'text' })
  content;

  // Nama asli file dan lokasi file lampiran di folder uploads
  @Column({ type: 'varchar', length: 255, nullable: true })
  file_name;

  @Column({ type: 'varchar', length: 255, nullable: true })
  file_path;

  @Column({ type: 'int', nullable: true })
  user_id;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @ManyToOne(() => User, (user) => user.posts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user;
}
```

### Langkah 13 - Helper validasi 422

Buka `src/common/validation.pipe.js`, isi dengan:

```js
import { UnprocessableEntityException, ValidationPipe } from '@nestjs/common';

// Menghasilkan error 422 dengan format { message, errors } seperti Laravel
export function validationPipe(dto) {
  return new ValidationPipe({
    expectedType: dto,
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (validationErrors) => {
      const errors = {};
      validationErrors.forEach((error) => {
        errors[error.property] = Object.values(error.constraints ?? {});
      });
      return new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors,
      });
    },
  });
}
```

### Langkah 14 - DTO artikel

Buka `src/posts/dto/create-post.dto.js`, isi dengan:

```js
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// Menghapus spasi di awal dan akhir teks
const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class CreatePostDto {
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  title;

  @Transform(trim)
  @IsString({ message: 'Isi artikel harus berupa teks' })
  @IsNotEmpty({ message: 'Isi artikel wajib diisi' })
  content;
}
```

Buka `src/posts/dto/update-post.dto.js`, isi dengan:

```js
import { Transform } from 'class-transformer';
import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class UpdatePostDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  title;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Isi artikel harus berupa teks' })
  @IsNotEmpty({ message: 'Isi artikel wajib diisi' })
  content;

  // Dikirim ReactJS saat mengubah artikel (method spoofing)
  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  // Bernilai '1' jika lampiran lama ingin dihapus
  @IsOptional()
  @IsIn(['0', '1'])
  remove_file;
}
```

### Langkah 15 - UsersService dan UsersModule

Buka `src/users/users.service.js`, isi dengan:

```js
import { Dependencies, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';

@Injectable()
@Dependencies(getRepositoryToken(User))
export class UsersService {
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }

  findByEmail(email) {
    return this.usersRepository.findOne({ where: { email } });
  }

  findById(id) {
    return this.usersRepository.findOne({ where: { id: Number(id) } });
  }

  create(data) {
    const user = this.usersRepository.create(data);
    return this.usersRepository.save(user);
  }
}
```

Buka `src/users/users.module.js`, isi dengan:

```js
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

### Langkah 16 - DTO registrasi dan login

Buka `src/auth/dto/register.dto.js`, isi dengan:

```js
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama wajib diisi' })
  @MaxLength(100, { message: 'Nama maksimal 100 karakter' })
  name;

  @IsEmail({}, { message: 'Format email tidak valid' })
  email;

  @IsString()
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  password;
}
```

Buka `src/auth/dto/login.dto.js`, isi dengan:

```js
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Format email tidak valid' })
  email;

  @IsString()
  @IsNotEmpty({ message: 'Password wajib diisi' })
  password;
}
```

### Langkah 17 - JwtAuthGuard

Buka `src/auth/token-blacklist.js`, isi dengan:

```js
// Menyimpan token yang sudah logout selama server berjalan
export const revokedTokens = new Set();
```

Buka `src/auth/jwt-auth.guard.js`, isi dengan:

```js
import { Dependencies, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { revokedTokens } from './token-blacklist';

@Injectable()
@Dependencies(JwtService)
export class JwtAuthGuard {
  constructor(jwtService) {
    this.jwtService = jwtService;
  }

  async canActivate(context) {
    const request = context.switchToHttp().getRequest();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token tidak ditemukan');
    }
    if (revokedTokens.has(token)) {
      throw new UnauthorizedException('Token sudah tidak berlaku, silakan login kembali');
    }

    try {
      request.user = await this.jwtService.verifyAsync(token);
      request.token = token;
    } catch {
      throw new UnauthorizedException('Token tidak valid atau kedaluwarsa');
    }
    return true;
  }
}
```

### Langkah 18 - AuthService

Buka `src/auth/auth.service.js`, isi dengan:

```js
import {
  ConflictException,
  Dependencies,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { revokedTokens } from './token-blacklist';

@Injectable()
@Dependencies(UsersService, JwtService)
export class AuthService {
  constructor(usersService, jwtService) {
    this.usersService = usersService;
    this.jwtService = jwtService;
  }

  async register(data) {
    if (await this.usersService.findByEmail(data.email)) {
      throw new ConflictException('Email sudah terdaftar');
    }

    // Password disimpan dalam bentuk hash, bukan teks asli
    const user = await this.usersService.create({
      name: data.name,
      email: data.email,
      password: await bcrypt.hash(data.password, 10),
    });

    return {
      message: 'Registrasi berhasil',
      user: { id: user.id, name: user.name, email: user.email },
    };
  }

  async login(data) {
    const user = await this.usersService.findByEmail(data.email);
    const valid = user && (await bcrypt.compare(data.password, user.password));

    if (!valid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload = { sub: user.id, email: user.email, name: user.name };

    return {
      message: 'Login berhasil',
      token_type: 'Bearer',
      access_token: await this.jwtService.signAsync(payload),
      user: { id: user.id, name: user.name, email: user.email },
    };
  }

  async me(userId) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Pengguna tidak ditemukan');
    }
    return { id: user.id, name: user.name, email: user.email };
  }

  logout(token) {
    revokedTokens.add(token);
    return { message: 'Logout berhasil' };
  }
}
```

### Langkah 19 - AuthController dan AuthModule

Buka `src/auth/auth.controller.js`, isi dengan:

```js
import {
  Bind,
  Body,
  Controller,
  Dependencies,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { validationPipe } from '../common/validation.pipe';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
@Dependencies(AuthService)
export class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  @Post('register')
  @Bind(Body(validationPipe(RegisterDto)))
  register(body) {
    return this.authService.register(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Bind(Body(validationPipe(LoginDto)))
  login(body) {
    return this.authService.login(body);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @Bind(Req())
  me(request) {
    return this.authService.me(request.user.sub);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @Bind(Req())
  logout(request) {
    return this.authService.logout(request.token);
  }
}
```

Buka `src/auth/auth.module.js`, isi dengan:

```js
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config) => ({
        secret: config.get('JWT_SECRET'),
        signOptions: { expiresIn: config.get('JWT_EXPIRES_IN') || '1h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard],
  exports: [JwtModule, JwtAuthGuard],
})
export class AuthModule {}
```

### Langkah 20 - Konfigurasi upload

Buka `src/posts/upload.config.js`, isi dengan:

```js
import { UnprocessableEntityException } from '@nestjs/common';
import { existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { extname } from 'node:path';
import { diskStorage } from 'multer';

const UPLOAD_DIR = 'uploads/posts';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf', '.doc',
  '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.zip',
];

mkdirSync(UPLOAD_DIR, { recursive: true });

export function deleteStoredFile(filePath) {
  if (filePath && existsSync(filePath)) unlinkSync(filePath);
}

function fileError(message) {
  return new UnprocessableEntityException({ message, errors: { file: [message] } });
}

export function validateFileSize(file) {
  if (file && file.size > MAX_FILE_SIZE) {
    deleteStoredFile(file.path);
    throw fileError('Ukuran file maksimal 5 MB.');
  }
}

export const postFileOptions = {
  storage: diskStorage({
    destination: UPLOAD_DIR,
    filename: (request, file, callback) => {
      const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      callback(null, name + extname(file.originalname).toLowerCase());
    },
  }),
  fileFilter: (request, file, callback) => {
    const ext = extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return callback(fileError('Tipe file tidak diizinkan.'), false);
    }
    callback(null, true);
  },
};
```

### Langkah 21 - PostsService

Buka `src/posts/posts.service.js`, isi dengan:

```js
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
```

### Langkah 22 - PostsController dan PostsModule

Buka `src/posts/posts.controller.js`, isi dengan:

```js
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
```

Buka `src/posts/posts.module.js`, isi dengan:

```js
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Post } from './post.entity';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
  imports: [TypeOrmModule.forFeature([Post]), AuthModule],
  controllers: [PostsController],
  providers: [PostsService],
})
export class PostsModule {}
```

### Langkah 23 - Jalankan server

```bash
npm run start:dev
```

Terminal tidak menampilkan error, dan tabel `users` serta `posts` muncul di database `blog_nest`.

### Langkah 24 - .gitignore

Pastikan `.gitignore` berisi:

```text
node_modules/
uploads/
.env
```

### Langkah 25 - Siapkan Postman

1. Klik **Import**, pilih `praktikum_nest_nim/postman/Blog-NestJS.postman_collection.json`. Variabel dan script token sudah terisi (nama variabel di script saya ubah dari `data` menjadi `res`, karena `data` bentrok saat diuji dengan Newman).
2. Pada request yang punya baris `file` (Create Post, Update Post, Update Post (Andi), Create Post File Salah), **pilih ulang berkasnya** dari folder `praktikum_nest_nim/contoh-file`.
3. Kirim request **satu per satu** dengan urutan di bawah. Jangan pakai *Run collection*, karena Logout ada di folder pertama.

### Langkah 26-33 - Pengujian

Tangkap layar setiap hasil untuk laporan.

| No | Langkah | Request di collection | Hasil yang diharapkan |
|----|---------|-----------------------|-----------------------|
| 1 | 26 | Register Budi, Register Andi | 201 Created |
| 2 | 26 | Register Email Sama (409) | 409 Email sudah terdaftar |
| 3 | 27 | Login Budi | 200 OK, ada access_token |
| 4 | 27 | Login Password Salah (401) | 401 Email atau password salah |
| 5 | 27 | Login Andi | 200 OK |
| 6 | 27 | Profil Budi | 200 OK |
| 7 | 28 | Create Post Tanpa Token (401) | 401 Token tidak ditemukan |
| 8 | 28 | Create Post | 201 Created, ada file_url |
| 9 | 29 | Get All Posts, Get Post Detail | 200 OK |
| 10 | 29 | Open File | 200 OK, gambar tampil |
| 11 | 29 | Get Post 9999 (404) | 404 Post tidak ditemukan |
| 12 | 30 | Update Post | 200 OK, judul dan file berubah |
| 13 | 30 | Remove File | 200 OK, file_name null |
| 14 | 31 | Update Post (Andi), Delete Post (Andi) | 403 Forbidden |
| 15 | 32 | Create Post Invalid (422) | 422 Judul wajib diisi |
| 16 | 32 | Create Post File Salah (422) | 422 Tipe file tidak diizinkan |
| 17 | 33 | Delete Post (Budi) | 200 Post berhasil dihapus |
| 18 | 33 | Logout Budi, lalu Profil Budi | 200, lalu 401 |

Setelah selesai, pada collection klik titik tiga, pilih **Export**, lalu lampirkan berkas .json di laporan.

Jika diulang dari awal, hapus dulu tabel `posts` lalu `users` di phpMyAdmin dan jalankan ulang server. Kalau tidak, Register akan menghasilkan 409.

> Folder `praktikum_react_nim` di zip ini sudah dikerjakan sampai Langkah 36. Langkah di bawah menjelaskan apa yang diubah.

### Langkah 34 - Siapkan proyek ReactJS Modul 12

```bash
cd praktikum_react_nim
npm install
```

### Langkah 35 - Arahkan ReactJS ke NestJS

Ubah `.env` di proyek ReactJS:

```ini
VITE_API_URL=http://localhost:3000/api
```

### Langkah 36 - Ganti teks "Laravel"

Di `src/api/client.js`, ubah pesan gagal terhubung:

```js
throw new Error(
  "Tidak dapat terhubung ke server. Pastikan backend NestJS (npm run start:dev) sedang berjalan.",
);
```

Lalu ganti tulisan Laravel menjadi NestJS di `Navbar.jsx`, `PostsPage.jsx`, `RegisterPage.jsx`, dan `PostFormPage.jsx`.

### Tambahan: aktifkan Tailwind (tidak ada di modul)

Di repo Modul 12, plugin Tailwind belum didaftarkan sehingga halaman tampil tanpa styling. `vite.config.js` menjadi:

```js
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

### Langkah 37 - Jalankan bersamaan

1. XAMPP: Start MySQL.
2. Terminal 1: `cd praktikum_nest_nim` lalu `npm run start:dev`
3. Terminal 2: `cd praktikum_react_nim` lalu `npm run dev`
4. Buka http://localhost:5173

## C. Masalah yang sering muncul

| Pesan | Solusi |
|-------|--------|
| Unknown database | Buat database `blog_nest` (Langkah 6) |
| ECONNREFUSED 127.0.0.1:3306 | Start MySQL di XAMPP |
| Unexpected token '@' | Periksa `babel.config.json` (Langkah 5) |
| EADDRINUSE :3000 | Tutup server lama (Ctrl + C) |
| Blocked by CORS policy | Periksa `FRONTEND_URL` di `.env`, jalankan ulang server |
| 401 Token tidak ditemukan | Isi Authorization, Bearer Token |
| 422 | Baca isi `errors` pada respons |
