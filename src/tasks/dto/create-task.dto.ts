import { IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTaskDto {
  @ApiProperty({ example: 'Write docs' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Add Swagger docs for API' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean = false;

  @ApiProperty({ example: 1 })
  @IsInt()
  userId: number;
}
