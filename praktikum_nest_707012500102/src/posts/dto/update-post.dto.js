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
