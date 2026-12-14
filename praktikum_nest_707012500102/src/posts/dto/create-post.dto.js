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
