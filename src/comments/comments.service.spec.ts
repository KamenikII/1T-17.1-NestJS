import { Test, TestingModule } from '@nestjs/testing';
import { CommentsService } from './comments.service';

describe('CommentsService', () => {
  let service: CommentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CommentsService],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates, finds, updates, and removes a comment', () => {
    const created = service.create({ taskId: 1, userId: 2, text: 'hello' });
    expect(created.id).toBeGreaterThan(0);
    expect(created.taskId).toBe(1);
    const fetched = service.findOne(created.id);
    expect(fetched.text).toBe('hello');
    const updated = service.update(created.id, { text: 'updated' });
    expect(updated.text).toBe('updated');
    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow('Comment with id');
  });

  it('filters comments by task id', () => {
    const c1 = service.create({ taskId: 10, userId: 1, text: 'a' });
    const c2 = service.create({ taskId: 11, userId: 1, text: 'b' });
    const c3 = service.create({ taskId: 10, userId: 2, text: 'c' });
    const for10 = service.findByTask(10).map((c) => c.id).sort();
    expect(for10).toEqual([c1.id, c3.id].sort());
    // cleanup
    [c1, c2, c3].forEach((c) => service.remove(c.id));
  });
});
