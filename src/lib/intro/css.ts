/** Turns `{ 't-glide': 3600 }` into `--t-glide: 3600ms` for a style attribute. */
export function msVars(vars: Record<string, number>): string {
	return Object.entries(vars)
		.map(([name, ms]) => `--${name}: ${ms}ms`)
		.join('; ');
}
