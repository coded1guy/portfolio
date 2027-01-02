import { describe, expect, it } from 'vitest';
import { contactSchema, homeSchema, jsonLd } from './schema.ts';
import { contactPage } from '#lib/content/contact.ts';
import { person } from '#lib/content/seo.ts';
import { skillRows } from '#lib/content/skills.ts';
import { contact, pageTitle, site } from '#lib/content/site.ts';

type Node = { '@type'?: string; '@id'?: string; '@graph'?: Node[]; [key: string]: unknown };

/** What a search engine reads back out of the tag. */
const parse = (tag: string): Node => JSON.parse(tag.replace(/^<script type="application\/ld\+json">/, '').replace(/<\/script>$/, ''));

const home = parse(jsonLd(homeSchema));
const find = (type: string) => home['@graph']?.find((node) => node['@type'] === type) as Node;
const me = find('ProfilePage').mainEntity as Node;

describe('jsonLd', () => {
	it('wraps the data in a JSON-LD tag that reads back the same', () => {
		expect(parse(jsonLd({ name: 'Emmanuel' }))).toEqual({ name: 'Emmanuel' });
	});

	it('escapes every “<”, so no string can close the tag early', () => {
		const tag = jsonLd({ note: '</script><script>alert(1)</script>' });
		expect(tag.match(/</g)).toHaveLength(2); // the tag's own opening and closing
		expect(parse(tag)).toEqual({ note: '</script><script>alert(1)</script>' });
	});
});

describe('homeSchema', () => {
	it('names the site after the person, with the brand name too', () => {
		expect(home['@context']).toBe('https://schema.org');
		expect(find('WebSite')).toMatchObject({ name: site.name, alternateName: person.alternateName, url: `${site.url}/` });
	});

	it('is a profile page about the person, linking the profiles elsewhere', () => {
		expect(find('ProfilePage')).toMatchObject({ url: `${site.url}/`, name: site.title, isPartOf: { '@id': find('WebSite')['@id'] } });
		expect(me).toMatchObject({
			'@type': 'Person',
			'@id': `${site.url}/#person`,
			name: site.name,
			jobTitle: person.jobTitle,
			description: site.description,
			address: { addressLocality: person.locality, addressCountry: person.country },
			email: `mailto:${contact.email}`,
			sameAs: [contact.linkedin, contact.github, contact.x]
		});
	});

	it('gives the photo as a full address on the site', () => {
		expect(me.image).toMatch(new RegExp(`^${site.url}/.+\\.jpg$`));
	});

	it('knows the fields behind the work and the hands-on skills', () => {
		const hands = skillRows.find((row) => row.depth === 'hands')?.words ?? [];
		expect(me.knowsAbout).toEqual([...person.knowsAbout, ...hands]);
		expect(hands.length).toBeGreaterThan(0);
	});
});

describe('contactSchema', () => {
	it('is the contact page for the same person', () => {
		const page = parse(jsonLd(contactSchema));
		expect(page).toMatchObject({ '@type': 'ContactPage', url: `${site.url}/contact`, name: pageTitle(contactPage.title) });
		expect(page.isPartOf).toEqual(find('WebSite'));
		expect(page.mainEntity).toMatchObject({ '@id': me['@id'], name: site.name, email: me.email, sameAs: me.sameAs });
	});
});
