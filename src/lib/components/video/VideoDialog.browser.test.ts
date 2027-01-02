import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import VideoDialog from './VideoDialog.svelte';

function opener() {
	const button = document.createElement('button');
	button.textContent = 'Watch';
	document.body.append(button);
	button.focus();
	return button;
}

afterEach(() => {
	for (const button of document.querySelectorAll('body > button')) button.remove();
});

describe('VideoDialog', () => {
	it('is closed until asked to open', async () => {
		const { container } = await render(VideoDialog, { title: 'Who I am' });
		expect(container.querySelector('dialog')?.open).toBe(false);
	});

	it('opens as a labelled modal and moves focus inside', async () => {
		const screen = await render(VideoDialog, { title: 'Who I am' });
		opener();
		screen.component.show();
		const dialog = page.getByRole('dialog', { name: 'Who I am' });
		await expect.element(dialog).toBeVisible();
		expect(dialog.element().contains(document.activeElement)).toBe(true);
	});

	it('shows a placeholder until the video exists', async () => {
		const screen = await render(VideoDialog, { title: 'Who I am' });
		screen.component.show();
		await expect.element(screen.getByText(/being recorded/)).toBeVisible();
		expect(screen.container.querySelector('video')).toBeNull();
	});

	it('closes on Escape and gives focus back to the opener', async () => {
		const screen = await render(VideoDialog, { title: 'Who I am' });
		const button = opener();
		screen.component.show();
		await userEvent.keyboard('{Escape}');
		await expect.poll(() => screen.container.querySelector('dialog')?.open).toBe(false);
		expect(document.activeElement).toBe(button);
	});

	it('closes from its Close button', async () => {
		const screen = await render(VideoDialog, { title: 'Who I am' });
		screen.component.show();
		await screen.getByRole('button', { name: 'Close' }).click();
		await expect.poll(() => screen.container.querySelector('dialog')?.open).toBe(false);
	});

	it('closes when the dim area around the player is clicked, not the player', async () => {
		const screen = await render(VideoDialog, { title: 'Who I am' });
		screen.component.show();
		const dialog = page.getByRole('dialog');
		await screen.getByText(/being recorded/).click();
		expect(screen.container.querySelector('dialog')?.open).toBe(true);
		await dialog.click({ position: { x: 4, y: 4 } });
		await expect.poll(() => screen.container.querySelector('dialog')?.open).toBe(false);
	});

	it('never autoplays and downloads nothing up front', async () => {
		const screen = await render(VideoDialog, { title: 'Who I am', src: '/video.mp4', captions: 'data:text/vtt,WEBVTT' });
		screen.component.show();
		const video = screen.container.querySelector('video') as HTMLVideoElement;
		expect(video.autoplay).toBe(false);
		expect(video.preload).toBe('none');
		expect(video.controls).toBe(true);
		expect(video.paused).toBe(true);
		const track = video.querySelector('track') as HTMLTrackElement;
		expect(track.kind).toBe('captions');
		expect(track.default).toBe(false);   // offered from CC, off at first: the video shows its key words on screen
	});

	it('pauses the video when it closes', async () => {
		const screen = await render(VideoDialog, { title: 'Who I am', src: '/video.mp4' });
		screen.component.show();
		const video = screen.container.querySelector('video') as HTMLVideoElement;
		let paused = false;
		video.addEventListener('pause', () => (paused = true));
		Object.defineProperty(video, 'paused', { get: () => paused });
		video.pause = () => {
			paused = true;
		};
		screen.component.close();
		await expect.poll(() => paused).toBe(true);
		expect(video.querySelector('track')).toBeNull();
	});
});
