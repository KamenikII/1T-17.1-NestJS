import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateUserDto {
  @ApiProperty({ example: 'Alice', description: 'Full name of the user' })
  @IsString()
  @Field()
  name: string;

  @ApiProperty({ example: 'alice@example.com' })
  @IsEmail()
  @Field()
  email: string;

  @ApiProperty({ minLength: 6, example: 'secret123' })
  @IsString()
  @MinLength(6)
  @Field()
  password: string;
}
