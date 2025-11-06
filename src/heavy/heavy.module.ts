import { Module } from '@nestjs/common';
import { HeavyController } from './heavy.controller';
import { QueueModule } from '../queue/queue.module';

@Module({
	imports: [QueueModule],
	controllers: [HeavyController],
})
export class HeavyModule {}


