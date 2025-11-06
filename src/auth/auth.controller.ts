import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiBody,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { Public } from './jwt-auth.guard';
import { LoginDto } from './dto/login.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user and get an access token' })
  @ApiCreatedResponse({ description: 'User registered successfully' })
  register(@Body() dto: CreateUserDto) {
    const user = this.usersService.create(dto);
    const { id, name, email, createdAt, taskIds } = user;
    const safe = { id, name, email, createdAt, taskIds };
    return this.authService
      .issueTokenForUser({ id: safe.id, email: safe.email })
      .then((accessToken) => ({ user: safe, accessToken }));
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login and receive JWT access token' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ description: 'Successful login' })
  login(@Body() body: LoginDto) {
    return this.authService.login(body.email, body.password);
  }
}
