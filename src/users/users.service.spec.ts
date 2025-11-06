import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates a user and hashes password', () => {
    const user = service.create({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'secret123',
    });
    expect(user.id).toBeGreaterThan(0);
    expect(user.taskIds).toEqual([]);
    expect(user).toMatchObject({ name: 'Alice', email: 'alice@example.com' });
    // ensure raw password is not stored
    // @ts-expect-error password should not exist on returned object
    expect(user.password).toBeUndefined();
  });

  it('throws on duplicate email', () => {
    service.create({ name: 'Bob', email: 'dupe@example.com', password: 'pw12345' });
    expect(() =>
      service.create({ name: 'Bobby', email: 'dupe@example.com', password: 'pw99999' }),
    ).toThrow('Email already registered');
  });

  it('updates user and rehashes password when provided', () => {
    const created = service.create({ name: 'Carol', email: 'carol@example.com', password: 'pass111' });
    const beforeHash = service.findOne(created.id).passwordHash;
    const updated = service.update(created.id, { name: 'Caroline', password: 'newpass222' });
    const after = service.findOne(created.id);
    expect(updated.name).toBe('Caroline');
    expect(after.passwordHash).not.toEqual(beforeHash);
  });

  it('removes user and throws when fetching later', () => {
    const created = service.create({ name: 'Dave', email: 'dave@example.com', password: 'pass' });
    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow('User with id');
  });
});
