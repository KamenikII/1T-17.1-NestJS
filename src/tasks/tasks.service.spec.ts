import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TasksService],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates a task with defaults and retrieves it', () => {
    const created = service.create({ title: 'T1', description: '', isCompleted: undefined as any, userId: 1 });
    expect(created.id).toBeGreaterThan(0);
    expect(created.isCompleted).toBe(false);
    expect(service.findOne(created.id)).toMatchObject({ title: 'T1', userId: 1 });
  });

  it('updates and removes a task', () => {
    const created = service.create({ title: 'T2', description: 'd', isCompleted: false, userId: 2 });
    const updated = service.update(created.id, { isCompleted: true });
    expect(updated.isCompleted).toBe(true);
    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow('Task with id');
  });
});
