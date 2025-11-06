import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class User {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field()
  email: string;

  // Intentionally not exposed via GraphQL
  passwordHash: string;

  @Field()
  createdAt: Date;

  @Field(() => [Int])
  taskIds: number[];
}
