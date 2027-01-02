<script lang="ts">
	import ContactPage from '#lib/components/contact/ContactPage.svelte';
	import Seo from '#lib/components/seo/Seo.svelte';
	import { contactPage } from '#lib/content/contact.ts';
	import { shareImages } from '#lib/content/seo.ts';
	import { pageTitle } from '#lib/content/site.ts';
	import { contactSchema } from '#lib/seo/schema.ts';
</script>

<Seo title={pageTitle(contactPage.title)} description={contactPage.description} path="/contact" image={shareImages.contact} schema={contactSchema} />

<ContactPage />
