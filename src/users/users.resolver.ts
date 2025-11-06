import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => [User], { name: 'users' })
  findAll(): User[] {
    return this.usersService.findAll();
  }

  @Query(() => User, { name: 'user' })
  findOne(@Args('id', { type: () => Int }) id: number): User {
    return this.usersService.findOne(id);
  }

  @Mutation(() => User, { name: 'createUser' })
  create(@Args('input') input: CreateUserDto): User {
    return this.usersService.create(input);
  }

  @Mutation(() => User, { name: 'updateUser' })
  update(
    @Args('id', { type: () => Int }) id: number,
    @Args('input') input: UpdateUserDto,
  ): User {
    return this.usersService.update(id, input);
  }

  @Mutation(() => Boolean, { name: 'removeUser' })
  remove(@Args('id', { type: () => Int }) id: number): boolean {
    this.usersService.remove(id);
    return true;
  }
}


