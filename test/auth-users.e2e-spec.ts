import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Auth & Users (e2e)', () => {
  let app: INestApplication<App>;
  let http: any;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    http = request(app.getHttpServer());
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a user and returns access token', async () => {
    const res = await http
      .post('/auth/register')
      .send({ name: 'Eve', email: 'eve@example.com', password: 'secret123' })
      .expect(201);
    expect(res.body.user).toMatchObject({ name: 'Eve', email: 'eve@example.com' });
    expect(res.body.accessToken).toBeTruthy();
  });

  it('logs in and can access protected /users/me/profile', async () => {
    // ensure user exists
    await http
      .post('/auth/register')
      .send({ name: 'Frank', email: 'frank@example.com', password: 'secret123' })
      .expect(201);

    const login = await http
      .post('/auth/login')
      .send({ email: 'frank@example.com', password: 'secret123' })
      .expect(201);

    const token: string = login.body.accessToken;
    expect(token).toBeTruthy();

    const me = await http
      .get('/users/me/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(me.body).toMatchObject({ email: 'frank@example.com', name: 'Frank' });
  });
});


