import { Injectable } from '@nestjs/common';

type JobStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface QueueJob<TInput = any, TResult = any> {
	id: string;
	status: JobStatus;
	progress: number; // 0..100
	input?: TInput;
	result?: TResult;
	error?: string;
}

interface InternalJob<TInput, TResult> {
	job: QueueJob<TInput, TResult>;
	handler: (update: (progress: number) => void) => Promise<TResult>;
}

@Injectable()
export class QueueService {
	private queue: InternalJob<any, any>[] = [];
	private jobs = new Map<string, QueueJob<any, any>>();
	private isProcessing = false;

	async enqueue<TInput, TResult>(
		input: TInput,
		handler: (update: (progress: number) => void) => Promise<TResult>,
	): Promise<string> {
		const id = this.generateId();
		const job: QueueJob<TInput, TResult> = {
			id,
			status: 'queued',
			progress: 0,
			input,
		};
		this.jobs.set(id, job);
		this.queue.push({ job, handler });
		void this.processNext();
		return id;
	}

	getJob(id: string): QueueJob<any, any> | undefined {
		return this.jobs.get(id);
	}

	private async processNext(): Promise<void> {
		if (this.isProcessing) return;
		this.isProcessing = true;
		try {
			while (this.queue.length > 0) {
				const current = this.queue.shift();
				if (!current) break;
				const { job, handler } = current;
				job.status = 'processing';
				job.progress = 0;
				try {
					const result = await handler((p) => {
						job.progress = Math.max(0, Math.min(100, Math.floor(p)));
					});
					job.result = result;
					job.progress = 100;
					job.status = 'completed';
				} catch (err: any) {
					job.status = 'failed';
					job.error = err?.message ?? String(err);
				}
			}
		} finally {
			this.isProcessing = false;
		}
	}

	private generateId(): string {
		return Math.random().toString(36).slice(2) + Date.now().toString(36);
	}
}


