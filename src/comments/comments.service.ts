import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Comment } from './entities/comment.entity';

@Injectable()
export class CommentsService {
  private comments: Comment[] = [];
  private nextId = 1;

  create(dto: CreateCommentDto): Comment {
    const newComment: Comment = {
      id: this.nextId++,
      taskId: dto.taskId,
      userId: dto.userId,
      text: dto.text,
      author: '',
      createdAt: new Date(),
    };
    this.comments.push(newComment);
    return newComment;
  }

  findAll(): Comment[] {
    return this.comments;
  }

  findOne(id: number): Comment {
    const comment = this.comments.find((c) => c.id === id);
    if (!comment)
      throw new NotFoundException(`Comment with id ${id} not found`);
    return comment;
  }

  findByTask(taskId: number): Comment[] {
    return this.comments.filter((c) => c.taskId === taskId);
  }

  update(id: number, dto: UpdateCommentDto): Comment {
    const comment = this.findOne(id);
    Object.assign(comment, dto);
    return comment;
  }

  remove(id: number): void {
    const index = this.comments.findIndex((c) => c.id === id);
    if (index === -1)
      throw new NotFoundException(`Comment with id ${id} not found`);
    this.comments.splice(index, 1);
  }
}
