/** Starts `vite preview` on the production build and resolves once it answers. */
import { spawn, type ChildProcess } from 'node:child_process';

export interface Server {
	url: string;
	close(): void;
}

export async function preview(port: number): Promise<Server> {
	const child: ChildProcess = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], {
		stdio: ['ignore', 'ignore', 'inherit']
	});
	const url = `http://localhost:${port}`;
	const close = () => child.kill();

	for (let attempt = 0; attempt < 100; attempt++) {
		if (child.exitCode !== null) throw new Error(`vite preview exited with code ${child.exitCode}`);
		try {
			if ((await fetch(url)).ok) return { url, close };
		} catch {
			// Not up yet.
		}
		await new Promise((resolve) => setTimeout(resolve, 100));
	}
	close();
	throw new Error(`vite preview did not start on port ${port}`);
}
