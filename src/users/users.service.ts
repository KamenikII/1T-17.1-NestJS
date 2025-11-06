import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  private users: User[] = [];
  private nextId = 1;

  create(dto: CreateUserDto): User {
    const existing = this.users.find(
      (u) => u.email.toLowerCase() === dto.email.toLowerCase(),
    );
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    const passwordHash = bcrypt.hashSync(dto.password, 10);
    const newUser: User = {
      id: this.nextId++,
      name: dto.name,
      email: dto.email,
      passwordHash,
      taskIds: [],
      createdAt: new Date(),
    };
    this.users.push(newUser);
    return newUser;
  }

  findAll(): User[] {
    return this.users;
  }

  findOne(id: number): User {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException(`User with id ${id} not found`);
    return user;
  }

  update(id: number, dto: UpdateUserDto): User {
    const user = this.findOne(id);
    if (dto.password) {
      user.passwordHash = bcrypt.hashSync(dto.password, 10);
      // remove password from dto to avoid accidental assignment below
      delete (dto as unknown as { password?: string }).password;
    }
    Object.assign(user, dto);
    return user;
  }

  remove(id: number): void {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1)
      throw new NotFoundException(`User with id ${id} not found`);
    this.users.splice(index, 1);
  }
}
