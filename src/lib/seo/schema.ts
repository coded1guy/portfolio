/**
 * Structured data for search engines (schema.org, as JSON-LD): who the site is
 * about, and the profiles elsewhere that are the same person, so a search for
 * the name can bring the site, the name and the picture together.
 */
import portrait from '#lib/assets/photo/emmanuel-960.jpg';
import { contactPage } from '#lib/content/contact.ts';
import { person } from '#lib/content/seo.ts';
import { skillRows } from '#lib/content/skills.ts';
import { contact, pageTitle, site } from '#lib/content/site.ts';

const home = `${site.url}/`;
const ids = { website: `${home}#website`, person: `${home}#person` };

/** The profiles elsewhere that are the same person. */
const sameAs = [contact.linkedin, contact.github, contact.x];

const website = {
	'@type': 'WebSite',
	'@id': ids.website,
	url: home,
	name: site.name,
	alternateName: person.alternateName,
	inLanguage: 'en'
};

/**
 * The script resolves the photo against its own address, the server against
 * none, so keep only the path: the page and its script then agree.
 */
const photo = `${site.url}${new URL(portrait, home).pathname}`;

/** The landing page: the site, and the person it's about. */
export const homeSchema = {
	'@context': 'https://schema.org',
	'@graph': [
		website,
		{
			'@type': 'ProfilePage',
			url: home,
			name: site.title,
			isPartOf: { '@id': ids.website },
			mainEntity: {
				'@type': 'Person',
				'@id': ids.person,
				name: site.name,
				alternateName: person.alternateName,
				url: home,
				image: photo,
				jobTitle: person.jobTitle,
				description: site.description,
				address: { '@type': 'PostalAddress', addressLocality: person.locality, addressCountry: person.country },
				email: `mailto:${contact.email}`,
				sameAs,
				knowsAbout: [...person.knowsAbout, ...skillRows.filter((row) => row.depth === 'hands').flatMap((row) => row.words)]
			}
		}
	]
};

/** The contact page: how to reach the same person. */
export const contactSchema = {
	'@context': 'https://schema.org',
	'@type': 'ContactPage',
	url: `${site.url}/contact`,
	name: pageTitle(contactPage.title),
	isPartOf: website,
	mainEntity: { '@type': 'Person', '@id': ids.person, name: site.name, url: home, email: `mailto:${contact.email}`, sameAs }
};

/**
 * The data as a JSON-LD <script> tag, for {@html} in <svelte:head>. Every `<`
 * is escaped, so no string in the data can close the tag early.
 */
export function jsonLd(data: object): string {
	return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
