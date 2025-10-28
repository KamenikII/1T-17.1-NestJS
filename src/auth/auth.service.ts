import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<{
    id: number;
    name: string;
    email: string;
    createdAt: Date;
    taskIds: number[];
  } | null> {
    const user = this.usersService
      .findAll()
      .find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return null;
    const { id, name, email: userEmail, createdAt, taskIds } = user;
    return { id, name, email: userEmail, createdAt, taskIds };
  }

  async issueTokenForUser(user: {
    id: number;
    email: string;
  }): Promise<string> {
    const payload = { sub: user.id, email: user.email };
    return this.jwtService.signAsync(payload);
  }

  async login(
    email: string,
    password: string,
  ): Promise<{
    user: {
      id: number;
      name: string;
      email: string;
      createdAt: Date;
      taskIds: number[];
    };
    accessToken: string;
  }> {
    const user = await this.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const accessToken = await this.issueTokenForUser(user);
    return { user, accessToken };
  }
}
