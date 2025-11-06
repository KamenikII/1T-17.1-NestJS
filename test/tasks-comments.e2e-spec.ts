import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Tasks & Comments (e2e)', () => {
  let app: INestApplication<App>;
  let http: any;
  let userId: number;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    http = request(app.getHttpServer());

    // seed a user (no auth required for task/comment endpoints)
    const res = await http
      .post('/auth/register')
      .send({ name: 'TaskOwner', email: 'owner@example.com', password: 'secret123' })
      .expect(201);
    userId = res.body.user.id;
    const login = await http
      .post('/auth/login')
      .send({ email: 'owner@example.com', password: 'secret123' })
      .expect(201);
    token = login.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates, reads, updates and deletes a task', async () => {
    const create = await http
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'My Task', description: 'desc', isCompleted: false, userId })
      .expect(201);
    const taskId = create.body.id as number;
    expect(taskId).toBeGreaterThan(0);

    const list = await http.get('/tasks').set('Authorization', `Bearer ${token}`).expect(200);
    expect(Array.isArray(list.body)).toBe(true);

    const fetched = await http
      .get(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(fetched.body).toMatchObject({ title: 'My Task', userId });

    const updated = await http
      .patch(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ isCompleted: true })
      .expect(200);
    expect(updated.body.isCompleted).toBe(true);

    await http.delete(`/tasks/${taskId}`).set('Authorization', `Bearer ${token}`).expect(200);
  });

  it('creates comments and filters by taskId', async () => {
    const t1 = await http
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task A', userId, description: '', isCompleted: false })
      .expect(201);
    const t2 = await http
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task B', userId, description: '', isCompleted: false })
      .expect(201);

    const c1 = await http
      .post('/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({ taskId: t1.body.id, userId, text: 'first' })
      .expect(201);
    const c2 = await http
      .post('/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({ taskId: t1.body.id, userId, text: 'second' })
      .expect(201);
    await http
      .post('/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({ taskId: t2.body.id, userId, text: 'other' })
      .expect(201);
    const forT1 = await http
      .get(`/comments?taskId=${t1.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const ids = (forT1.body as Array<{ id: number }>).map((c) => c.id).sort();
    expect(ids).toEqual([c1.body.id, c2.body.id].sort());
  });
});


