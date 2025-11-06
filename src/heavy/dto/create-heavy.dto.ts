export class CreateHeavyDto {
	// Number of steps the heavy job should simulate
	steps: number = 10;

	// Artificial delay per step in milliseconds
	delayMs: number = 500;

	// Optional payload to demonstrate passing inputs
	payload?: Record<string, any>;
}


