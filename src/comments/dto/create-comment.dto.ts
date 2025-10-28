import { IsInt, IsString } from 'class-validator';

export class CreateCommentDto {
  @IsInt()
  taskId: number;

  @IsInt()
  userId: number;

  @IsString()
  text: string;
}
