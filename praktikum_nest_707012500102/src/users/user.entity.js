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
