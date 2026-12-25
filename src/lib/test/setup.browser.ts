/** Component tests render with the real stylesheet, so layout and visibility match the site. */
import '../../app.css';
import { beforeEach } from 'vitest';

beforeEach(() => {
	delete document.documentElement.dataset.intro;
	sessionStorage.clear();
});
