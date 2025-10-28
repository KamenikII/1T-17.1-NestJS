export class User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;

  taskIds: number[];
}
