import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiCreatedResponse, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { Public } from './jwt-auth.guard';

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
    const { passwordHash, ...safe } = user as any;
    // issue a token for the newly registered user
    return this.authService.issueTokenForUser(safe as any).then(accessToken => ({ user: safe, accessToken }));
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login and receive JWT access token' })
  @ApiBody({ schema: { type: 'object', properties: { email: { type: 'string', example: 'alice@example.com' }, password: { type: 'string', example: 'secret123' } }, required: ['email','password'] } })
  @ApiOkResponse({ description: 'Successful login' })
  login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }
}


