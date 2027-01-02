import { stops } from '../../src/lib/content/experience.ts';
import { expect, gotoSettled, test } from './fixtures.ts';

const viewports = [
	{ width: 360, height: 740 },
	{ width: 390, height: 844 },
	{ width: 430, height: 932 },
	{ width: 768, height: 1024 },
	{ width: 1024, height: 768 },
	{ width: 1280, height: 720 },
	{ width: 1440, height: 900 },
	{ width: 1920, height: 1080 }
];

test.describe('responsive layout', () => {
	for (const size of viewports) {
		test.describe(`${size.width}×${size.height}`, () => {
			test.use({ viewport: size });

			test('nothing overflows sideways, before, during or after the intro', async ({ page }) => {
				await page.goto('/');
				let elapsed = 0;
				// Greeting, rolling dice, glide.
				for (const at of [800, 4500, 7200]) {
					await page.waitForTimeout(at - elapsed);
					elapsed = at;
					const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
					expect(overflow, `at ${at}ms`).toBeLessThanOrEqual(0);
				}
			});

			test('the longest role fits its column', async ({ page }) => {
				await gotoSettled(page);
				const fits = await page.locator('.die').first().evaluate((die) => {
					const column = die.closest('.\\@container') as HTMLElement;
					const widest = Math.max(...[...die.querySelectorAll<HTMLElement>('.text')].map((t) => t.scrollWidth));
					return { widest, die: die.getBoundingClientRect().width, right: die.getBoundingClientRect().right, column: column.getBoundingClientRect().right };
				});
				expect(fits.widest).toBeLessThanOrEqual(fits.die + 1);
				expect(fits.right).toBeLessThanOrEqual(fits.column + 1);
			});

			test('the bio sits clearly below the title', async ({ page }) => {
				await gotoSettled(page);
				const gap = await page.evaluate(() => {
					const dice = document.querySelector('h1 .dice') as HTMLElement;
					const bio = document.querySelector('[data-hero] .bio') as HTMLElement;
					return bio.getBoundingClientRect().top - dice.getBoundingClientRect().bottom;
				});
				// 28px on phones up to 40px on desktops.
				expect(gap).toBeGreaterThanOrEqual(24);
				expect(gap).toBeLessThanOrEqual(48);
			});

			test('the problem section never overflows sideways, with a case open', async ({ page }) => {
				await gotoSettled(page);
				await page.locator('section.problems').scrollIntoViewIfNeeded();
				await page.getByRole('button', { name: /Slow code and choke points/ }).click();
				await expect(page.locator('#case-8')).toBeVisible();
				const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
				expect(overflow).toBeLessThanOrEqual(0);
			});

			test('the review call to action never overflows sideways, even while it plays in', async ({ page }) => {
				await gotoSettled(page);
				await page.locator('section.review').scrollIntoViewIfNeeded();
				await expect(page.locator('section.review')).toHaveAttribute('data-revealed', 'true');
				// Mid-entrance, while the questions are still sliding in.
				await page.waitForTimeout(150);
				const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
				expect(overflow).toBeLessThanOrEqual(0);
			});

			test('the booking aside never overflows sideways, turning ring and all', async ({ page }) => {
				await gotoSettled(page);
				await page.locator('aside.talk').scrollIntoViewIfNeeded();
				await expect(page.locator('aside.talk')).toHaveAttribute('data-revealed', 'true');
				const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
				expect(overflow).toBeLessThanOrEqual(0);
			});

			test('the experience section never overflows sideways, at the first stop or the last', async ({ page }) => {
				await gotoSettled(page);
				const section = page.locator('section#experience');
				await section.scrollIntoViewIfNeeded();
				await expect(section).toHaveAttribute('data-revealed', 'true');
				for (const n of [1, stops.length]) {
					await page.locator(`#stop-${n}`).click();
					await expect(page.locator(`#stop-${n}`)).toHaveAttribute('aria-selected', 'true');
					const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
					expect(overflow, `at stop ${n}`).toBeLessThanOrEqual(0);
				}
			});

			test('the skills section never overflows sideways, drifting names and all', async ({ page }) => {
				await gotoSettled(page);
				const section = page.locator('section#skills');
				await section.scrollIntoViewIfNeeded();
				await expect(section).toHaveAttribute('data-moving', 'true');
				const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
				expect(overflow).toBeLessThanOrEqual(0);
			});

			test('the work with me aside never overflows sideways, and stays a short band with two clean lines on desktops', async ({ page }) => {
				await gotoSettled(page);
				const aside = page.locator('aside.work');
				await aside.scrollIntoViewIfNeeded();
				await expect(aside).toHaveAttribute('data-revealed', 'true');
				const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
				expect(overflow).toBeLessThanOrEqual(0);
				if (size.width < 1024) return;
				expect((await aside.boundingBox())!.height).toBeLessThan(600);
				// Each of the two lines stays on one line beside the button ("Tell me…" starts the second).
				const lines = await aside.evaluate((el) => {
					const tall = parseFloat(getComputedStyle(el.querySelector('.lines') as HTMLElement).lineHeight) * 1.5;
					return [...el.querySelectorAll<HTMLElement>('.line')].map((line) => line.getBoundingClientRect().height < tall);
				});
				expect(lines).toEqual([true, true]);
			});

			test('the footer never overflows sideways, and my name spans its content width', async ({ page }) => {
				await gotoSettled(page);
				await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
				const sizes = await page.evaluate(() => {
					const fit = document.querySelector('.site-footer .fit') as HTMLElement;
					return { page: document.documentElement.scrollWidth - window.innerWidth, name: (fit.querySelector('span') as HTMLElement).scrollWidth, fit: fit.clientWidth };
				});
				expect(sizes.page).toBeLessThanOrEqual(0);
				expect(Math.abs(sizes.name - sizes.fit)).toBeLessThanOrEqual(3);
			});

			test('the services lightbox never overflows sideways, and the page behind it stays put', async ({ page }) => {
				await gotoSettled(page);
				await page.locator('section.services').scrollIntoViewIfNeeded();
				await page.locator('#service-card-1').click();
				await expect(page.locator('#service-dialog')).toBeVisible();
				const sizes = await page.evaluate(() => {
					const panel = document.querySelector('#service-dialog .panel') as HTMLElement;
					return { page: document.documentElement.scrollWidth - window.innerWidth, panel: panel.scrollWidth - panel.clientWidth, locked: getComputedStyle(document.documentElement).overflow };
				});
				expect(sizes.page).toBeLessThanOrEqual(0);
				expect(sizes.panel).toBeLessThanOrEqual(0);
				expect(sizes.locked).toBe('hidden');
			});

			test('the contact page never overflows sideways, and “Let’s talk.” stays on one line', async ({ page }) => {
				await gotoSettled(page, '/contact');
				const fit = await page.evaluate(() => {
					const headline = document.querySelector('.contact h1') as HTMLElement;
					return {
						overflow: document.documentElement.scrollWidth - window.innerWidth,
						lines: Math.round(headline.getBoundingClientRect().height / parseFloat(getComputedStyle(headline).lineHeight))
					};
				});
				expect(fit.overflow).toBeLessThanOrEqual(0);
				expect(fit.lines).toBe(1);
			});

			test('the navigation is reachable', async ({ page }) => {
				await gotoSettled(page);
				const nav = page.getByRole('navigation', { name: 'Main' });
				await expect(nav.getByRole('link', { name: /home/ })).toBeVisible();
				if (size.width >= 1024) {
					await expect(nav.getByRole('link', { name: 'Work', exact: true })).toBeVisible();
					await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden();
				} else {
					await page.getByRole('button', { name: 'Open menu' }).click();
					const menu = page.getByRole('navigation', { name: 'Menu' });
					await expect(menu.getByRole('link', { name: 'Work' })).toBeVisible();
					// Full screen on phones, a 500px panel on the right from 640px.
					const panel = page.locator('#site-menu');
					// Once it has slid in.
					await expect.poll(async () => Math.round(((await panel.boundingBox())?.x ?? 0) + ((await panel.boundingBox())?.width ?? 0))).toBe(size.width);
					const box = await panel.boundingBox();
					expect(Math.round(box?.width ?? 0)).toBe(size.width < 640 ? size.width : 500);
					expect(Math.round(box?.height ?? 0)).toBe(size.height);
					await page.getByRole('button', { name: 'Close menu' }).click();
					await expect(menu).toBeHidden();
				}
			});

			if (size.width >= 1024) {
				test('the hero fits the screen, photo and button included', async ({ page }) => {
					await gotoSettled(page);
					const bottom = await page.evaluate(() =>
						Math.max(
							...['[data-hero] figure', '[data-hero] .watch', '[data-hero] .bio'].map(
								(selector) => document.querySelector(selector)?.getBoundingClientRect().bottom ?? Infinity
							)
						)
					);
					expect(bottom).toBeLessThanOrEqual(size.height);
				});

				test('the problem section fits the screen, list and case side by side', async ({ page }) => {
					await gotoSettled(page);
					const section = page.locator('section.problems');
					await section.scrollIntoViewIfNeeded();
					await expect(section).toHaveAttribute('data-revealed', 'true');
					const fit = await section.evaluate((el) => {
						const box = el.getBoundingClientRect();
						const board = (el.querySelector('.board') as HTMLElement).getBoundingClientRect();
						const row = (el.querySelector('#problem-1') as HTMLElement).getBoundingClientRect();
						const panel = (el.querySelector('#case-1') as HTMLElement).getBoundingClientRect();
						return { height: box.height, boardBottom: board.bottom - box.top, rowRight: row.right, panelLeft: panel.left };
					});
					expect(Math.round(fit.height)).toBe(size.height);
					expect(fit.boardBottom).toBeLessThanOrEqual(size.height);
					expect(fit.rowRight).toBeLessThan(fit.panelLeft);
				});

				test('the review call to action fits the screen, questions beside the copy', async ({ page }) => {
					await gotoSettled(page);
					const section = page.locator('section.review');
					await section.scrollIntoViewIfNeeded();
					await expect(section).toHaveAttribute('data-revealed', 'true');
					const fit = await section.evaluate((el) => {
						const box = el.getBoundingClientRect();
						const copy = (el.querySelector('.copy') as HTMLElement).getBoundingClientRect();
						const questions = (el.querySelector('.questions') as HTMLElement).getBoundingClientRect();
						return { height: box.height, bottom: Math.max(copy.bottom, questions.bottom) - box.top, copyRight: copy.right, questionsLeft: questions.left };
					});
					expect(Math.round(fit.height)).toBe(size.height);
					expect(fit.bottom).toBeLessThanOrEqual(size.height);
					expect(fit.copyRight).toBeLessThan(fit.questionsLeft);
				});

				test('the experience section fits the screen at every stop, rail and card included', async ({ page }) => {
					await gotoSettled(page);
					for (let n = 1; n <= stops.length; n++) {
						await page.evaluate(
							({ n, count }) => {
								const pin = document.querySelector('#experience .pin') as HTMLElement;
								const rect = pin.getBoundingClientRect();
								window.scrollTo({ top: rect.top + scrollY + ((n - 1) / (count - 1)) * (rect.height - innerHeight), behavior: 'instant' });
							},
							{ n, count: stops.length }
						);
						await expect(page.locator(`#stop-${n}`)).toHaveAttribute('aria-selected', 'true');
						const fit = await page.evaluate(() => {
							const q = (s: string) => (document.querySelector(`#experience ${s}`) as HTMLElement).getBoundingClientRect();
							return { stage: q('.stage').top, card: q('.card').bottom, rail: q('.view').height };
						});
						expect(Math.round(fit.stage), `stop ${n} pinned`).toBe(0);
						expect(fit.card, `stop ${n}`).toBeLessThanOrEqual(size.height);
						expect(fit.rail).toBeGreaterThan(100);
					}
				});

				test('the skills section fits the screen, all three rows included', async ({ page }) => {
					await gotoSettled(page);
					await page.evaluate(() => (document.querySelector('#skills') as HTMLElement).scrollIntoView({ behavior: 'instant' }));
					const fit = await page.evaluate(() => {
						const section = document.querySelector('#skills') as HTMLElement;
						const rows = [...section.querySelectorAll<HTMLElement>('.row')];
						return { section: section.getBoundingClientRect().height, last: (rows.at(-1) as HTMLElement).getBoundingClientRect().bottom - section.getBoundingClientRect().top, top: section.getBoundingClientRect().top };
					});
					expect(Math.abs(fit.top)).toBeLessThan(1);
					expect(Math.round(fit.section)).toBe(size.height);
					expect(fit.last).toBeLessThanOrEqual(size.height);
				});

				test('the services section fits the screen, three cards across', async ({ page }) => {
					await gotoSettled(page);
					const section = page.locator('section.services');
					await section.scrollIntoViewIfNeeded();
					await expect(section).toHaveAttribute('data-revealed', 'true');
					const fit = await section.evaluate((el) => {
						const box = el.getBoundingClientRect();
						const grid = (el.querySelector('.grid') as HTMLElement).getBoundingClientRect();
						const tops = [...el.querySelectorAll('.card')].map((card) => Math.round(card.getBoundingClientRect().top));
						return { height: box.height, gridBottom: grid.bottom - box.top, firstRow: tops.filter((t) => t === tops[0]).length };
					});
					expect(Math.round(fit.height)).toBe(size.height);
					expect(fit.gridBottom).toBeLessThanOrEqual(size.height);
					expect(fit.firstRow).toBe(3);
				});

				test('the contact page fits the screen, what to tell me beside the headline', async ({ page }) => {
					await gotoSettled(page, '/contact');
					const fit = await page.evaluate(() => {
						const box = (selector: string) => (document.querySelector(selector) as HTMLElement).getBoundingClientRect();
						return { nav: box('header.site-nav nav').bottom, kicker: box('.contact .kicker').top, head: box('.contact .head').right, prompts: box('.contact .prompts').left, note: box('.contact .note').bottom };
					});
					expect(fit.kicker).toBeGreaterThanOrEqual(fit.nav);
					expect(fit.head).toBeLessThan(fit.prompts);
					expect(fit.note).toBeLessThanOrEqual(size.height);
				});

				test('the photo sits left of the copy', async ({ page }) => {
					await gotoSettled(page);
					const photo = await page.locator('[data-hero] figure').boundingBox();
					const title = await page.getByRole('heading', { level: 1 }).boundingBox();
					expect((photo?.x ?? 0) + (photo?.width ?? 0)).toBeLessThan(title?.x ?? 0);
				});
			}
		});
	}
});
