/**
 * The skills section, after experience (Penpot: Pages › 07 · Skills).
 * Broader than the fintech sections: backend for any business, design and
 * frontend planned and led with my team, and stacks I can take on. Each row
 * is one depth, from what I build with every day to what I've explored.
 */
export type Depth = 'hands' | 'team' | 'explored';

export type SkillRow = {
	depth: Depth;
	tag: string;
	line: string;
	words: readonly string[];
};

export const skillsIntro = {
	overline: 'Skills',
	headline: 'Backend first. The whole product when you need it.',
	sub: 'Fintech is where I’ve done most of my work, but the skills travel. I build backends for any kind of business, and I plan and deliver the design and frontend with the engineers and designers I lead.'
} as const;

export const skillRows: readonly SkillRow[] = [
	{
		depth: 'hands',
		tag: 'Hands-on, every day',
		line: 'I build with these myself.',
		words: ['.NET', 'Node.js', 'PostgreSQL', 'AWS', 'TypeScript', 'Redis', 'SQL Server', 'NATS', 'Docker', 'C#']
	},
	{
		depth: 'team',
		tag: 'With my team',
		line: 'I plan it, design it with designers, and lead the engineers building it.',
		words: ['System design', 'Penpot UI/UX', 'Next.js', 'Requirements', 'Team lead']
	},
	{
		depth: 'explored',
		tag: 'Explored, ready to lead',
		line: 'Not daily, but far enough to plan, review and answer for the result.',
		words: ['Go', 'Rust', 'Svelte', '+ what your problem needs']
	}
];

export const skillsMotion = { pause: 'Pause the moving names', play: 'Play the moving names' } as const;
