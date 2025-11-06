import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { QueueService } from '../queue/queue.service';
import { CreateHeavyDto } from './dto/create-heavy.dto';

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

@Controller('heavy')
export class HeavyController {
	constructor(private readonly queueService: QueueService) {}

	@Post()
	async enqueue(@Body() dto: CreateHeavyDto) {
		const { steps = 10, delayMs = 500 } = dto ?? {} as any;
		const totalSteps = Math.max(1, Math.min(steps, 1000));
		const perStepDelay = Math.max(0, Math.min(delayMs, 60_000));

		const id = await this.queueService.enqueue(dto, async (update) => {
			for (let i = 1; i <= totalSteps; i++) {
				// simulate work per step
				await delay(perStepDelay);
				update((i / totalSteps) * 100);
			}
			// return a sample result using input
			return {
				message: 'Heavy task completed',
				steps: totalSteps,
				delayMs: perStepDelay,
				payloadEcho: dto?.payload ?? null,
				finishedAt: new Date().toISOString(),
			};
		});

		return { id, status: 'queued' };
	}

	@Get(':id')
	getStatus(@Param('id') id: string) {
		const job = this.queueService.getJob(id);
		if (!job) throw new NotFoundException('Job not found');
		return {
			id: job.id,
			status: job.status,
			progress: job.progress,
			result: job.status === 'completed' ? job.result : undefined,
			error: job.status === 'failed' ? job.error : undefined,
		};
	}
}


