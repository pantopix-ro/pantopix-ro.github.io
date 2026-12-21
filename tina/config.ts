// TinaCMS schema. Tina edits the same Markdown and JSON files the site reads at build time.
// Local editing: `npm run dev`, then open http://localhost:3000/admin/index.html
// Editing on the live site needs a Tina Cloud project: set NEXT_PUBLIC_TINA_CLIENT_ID and TINA_TOKEN (see README).
// `ui.router` tells the admin which page shows a document, so it opens a live preview you can click to edit.
import { defineConfig } from 'tinacms';

const str = (name: string, label = name, extra: object = {}) => ({ type: 'string' as const, name, label, ...extra });
const text = (name: string, label = name) => str(name, label, { ui: { component: 'textarea' } });
const list = (name: string, label: string, fields: any[]) => ({ type: 'object' as const, name, label, list: true, fields });
const block = (name: string, label: string, fields: any[]) => ({ type: 'object' as const, name, label, fields });

// Homepage sections. Each template has a component with the same name: the homepage's own in
// src/components/home/sections.tsx, the general-purpose ones in src/components/blocks/.
const bg = str('background', 'Background', { options: [{ value: 'white', label: 'White' }, { value: 'paper', label: 'Light grey' }, { value: 'navy', label: 'Navy' }] });
const anchor = str('anchor', 'Anchor', { description: 'Optional. Lets links jump here, e.g. "pricing" for /#pricing.' });
const rich = (name: string, label: string) => ({ type: 'rich-text' as const, name, label });
const labelled = (prefix: string, key = 'title') => ({ itemProps: (item: any) => ({ label: item?.[key] ? `${prefix}: ${item[key]}` : prefix }) });

const homeSections: any[] = [
  // The homepage as designed. Each keeps the anchor the header menu links to, so keep one of each.
  {
    name: 'wxHero', label: 'Hero, with menu and live architecture', ui: labelled('Hero', 'accent1'),
    fields: [str('line1', 'Title, line 1'), str('accent1', 'Title, coral part 1'), str('line2', 'Title, line 2'), str('accent2', 'Title, coral part 2'), str('caption', 'Caption under the animation')],
  },
  {
    name: 'wxServices', label: 'Services (metro map)', ui: labelled('Services'),
    fields: [
      str('title'), str('hint', 'Hint on touch screens'), text('mapLabel', 'Map description for screen readers'),
      { ...list('items', 'Offers', [
        str('id', 'Metro line', { options: [{ value: 'new', label: 'Product development line' }, { value: 'existing', label: 'Stabilise and scale line' }, { value: 'team', label: 'Team augmentation line' }], description: 'Each offer sits on one line of the map; the stops come from the map itself.' }),
        str('name', 'Badge'), str('short', 'Short line under the title'), text('situation'), text('text'), text('get', 'You get'), str('who', 'For'),
        str('uses', 'Capabilities it uses', { list: true, options: ['web', 'backend', 'cloud', 'ai'] }),
      ]), ui: labelled('Offer', 'name') },
    ],
  },
  {
    name: 'wxTech', label: 'Technologies (logo rows)', ui: labelled('Technologies'),
    fields: [str('title'), { ...list('groups', 'Rows', [
      str('id', 'Row speed and direction', { options: ['ai', 'cloud', 'web', 'backend'] }), str('name', 'Row name'),
      str('logos', 'Logos (names from src/components/stackIcons.ts)', { list: true }),
    ]), ui: labelled('Row', 'name') }],
  },
  { name: 'wxProducts', label: 'Products', ui: labelled('Products'), fields: [str('title', 'Title', { description: 'The product cards are in src/components/Products.tsx.' })] },
  { name: 'wxTeam', label: 'Team (photo carousel)', ui: labelled('Team'), fields: [str('title', 'Title', { description: 'Group photos come from public/team/group; the file name sets order and caption.' })] },
  { name: 'wxInsights', label: 'Insights (latest articles)', ui: labelled('Insights'), fields: [str('title')] },
  { name: 'wxContact', label: 'Contact (call and note form)', ui: labelled('Contact'), fields: [str('title'), text('lead')] },

  // General-purpose sections, for new content
  {
    name: 'text', label: 'Text section', ui: { ...labelled('Text'), defaultItem: { background: 'white', title: 'Section title' } },
    fields: [bg, anchor, str('eyebrow'), str('title'), rich('body', 'Text')],
  },
  {
    name: 'cta', label: 'Call to action', ui: { ...labelled('Call to action'), defaultItem: { background: 'navy', title: 'Ready to talk?', buttonLabel: 'Book a call', buttonLink: '/audit/' } },
    fields: [bg, anchor, str('title'), text('text'), str('buttonLabel', 'Button text'), str('buttonLink', 'Button link'), str('secondaryLabel', 'Second link text'), str('secondaryLink', 'Second link')],
  },
  {
    name: 'imageText', label: 'Image and text', ui: { ...labelled('Image and text'), defaultItem: { background: 'white', imageSide: 'right', title: 'Section title' } },
    fields: [bg, anchor, str('eyebrow'), str('title'), rich('body', 'Text'), { type: 'image', name: 'image', label: 'Image' }, str('imageAlt', 'Image description (for screen readers)'), str('imageSide', 'Image side', { options: ['left', 'right'] }), str('linkLabel', 'Link text'), str('link', 'Link')],
  },
  {
    name: 'cards', label: 'Cards', ui: { ...labelled('Cards'), defaultItem: { background: 'paper', title: 'Section title', items: [{ title: 'Card', text: 'Short text.' }] } },
    fields: [bg, anchor, str('eyebrow'), str('title'), text('intro'), { ...list('items', 'Cards', [str('title'), text('text'), str('linkLabel', 'Link text'), str('link', 'Link')]), ui: labelled('Card') }],
  },
  {
    name: 'quote', label: 'Quote', ui: { ...labelled('Quote', 'name'), defaultItem: { background: 'paper', quote: 'What the client said.', name: 'Name' } },
    fields: [bg, anchor, text('quote', 'Quote'), str('name', 'Name'), str('role', 'Role and company')],
  },
  {
    name: 'numbers', label: 'Numbers', ui: { ...labelled('Numbers'), defaultItem: { background: 'navy', items: [{ value: '95%', label: 'What it measures' }] } },
    fields: [bg, anchor, str('eyebrow'), str('title'), { ...list('items', 'Numbers', [str('value'), str('label')]), ui: labelled('Number', 'value') }],
  },
];

export default defineConfig({
  branch: process.env.GITHUB_BRANCH || 'main',
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID || null,
  token: process.env.TINA_TOKEN || null,
  build: { outputFolder: 'admin', publicFolder: 'public' },
  media: { tina: { mediaRoot: 'media', publicFolder: 'public' } },
  schema: {
    collections: [
      {
        name: 'services', label: 'Services', path: 'content/services', format: 'md',
        ui: { router: ({ document }) => `/services/${document._sys.filename}/` },
        fields: [
          str('title', 'Title', { isTitle: true, required: true }),
          str('group', 'Group', { options: ['Build', 'Run', 'Join'] }),
          { type: 'number', name: 'order', label: 'Order' },
          str('icon', 'Icon', { options: ['product', 'platform', 'ai', 'design', 'cloud', 'rescue', 'team'] }),
          text('summary', 'Summary'),
          str('stack', 'Stack'),
          { type: 'rich-text', name: 'body', label: 'Body', isBody: true },
        ],
      },
      {
        name: 'insights', label: 'Insights', path: 'content/insights', format: 'md',
        // Drafts have no page yet, so they open in the plain form editor.
        // An article with its own page on this site (Article link starting with /) opens there; other drafts have no page yet.
        ui: {
          router: ({ document }: any) => {
            const d = document._values ?? document;
            if (typeof d.link === 'string' && d.link.startsWith('/')) return d.link;
            return d.draft ? undefined : `/insights/${document._sys.filename}/`;
          },
        },
        fields: [
          str('title', 'Title', { isTitle: true, required: true }),
          str('category', 'Category'),
          str('badge', 'Badge'),
          text('summary', 'Summary'),
          str('author', 'Author'),
          { type: 'number', name: 'readTime', label: 'Minutes to read' },
          { type: 'number', name: 'order', label: 'Order' },
          { type: 'boolean', name: 'draft', label: 'Draft (shows as "coming soon", no page)' },
          str('link', 'Article link', { description: 'Optional. Adds a button to the card on /insights/. A page on this site (starting with /) opens in the same tab; an address elsewhere (https://…) opens a new one.' }),
          str('linkLabel', 'Button text', { description: 'Defaults to "Read the article →".' }),
          // Used by article pages with their own design (src/components/views/ArticleView.tsx)
          str('kicker', 'Line above the title'),
          str('headline', 'Headline on the article page', { description: 'Optional. The big title on the article page, if it should differ from the card title.' }),
          str('titleAccent', 'Coral part of the headline', { description: 'Words from the headline shown in coral, e.g. "complex industrial catalog". Empty: everything after the first colon.' }),
          text('lede', 'Lede under the title'),
          str('role', 'Author role'),
          text('authorBio', 'Author box text'),
          { type: 'image', name: 'photo', label: 'Author photo (round, in the author box)' },
          { type: 'image', name: 'heroPhoto', label: 'Header photo', description: 'A cut-out portrait (transparent PNG or WebP) shown on the right of the dark header on wide screens.' },
          str('ctaTitle', 'Side box label', { description: 'Defaults to "Free audit".' }),
          str('ctaHeading', 'Side box heading', { description: 'Optional. A short question or headline under the label.' }),
          text('ctaText', 'Side box text'),
          str('ctaButton', 'Side box button', { description: 'Defaults to "Book your free audit".' }),
          str('ctaLink', 'Side box link', { description: 'Defaults to /audit/. An address on another website opens in a new tab.' }),
          block('checklist', 'Checklist box', [str('title'), text('intro'), str('items', 'Questions', { list: true })]),
          { ...list('faq', 'FAQ', [str('q', 'Question'), text('a', 'Answer')]), ui: { itemProps: (i: any) => ({ label: i?.q || 'Question' }) } },
          text('review', 'Note for reviewers (not shown)'),
          { type: 'rich-text', name: 'body', label: 'Body', isBody: true },
        ],
      },
      {
        name: 'team', label: 'Team', path: 'content/team', format: 'json',
        ui: { allowedActions: { create: false, delete: false } },
        fields: [list('members', 'Members', [str('name', 'Name'), str('role', 'Role'), { type: 'image', name: 'photo', label: 'Photo' }, str('linkedin', 'LinkedIn URL')])],
      },
      {
        name: 'site', label: 'Site settings', path: 'content/site', format: 'json',
        ui: { allowedActions: { create: false, delete: false }, router: () => '/impressum/' },
        fields: [
          str('name', 'Name'), text('tagline', 'Footer tagline'), str('email', 'Email'), str('calendar', 'Calendar link'),
          str('calendarLabel', 'Calendar button'), str('address', 'Address'), str('linkedin', 'LinkedIn'), str('group', 'Group website'),
          block('contact', 'Contact section (bottom of most pages)', [str('eyebrow'), str('title'), text('text')]),
          list('nav', 'Navigation', [str('label', 'Label'), str('href', 'Link')]),
          block('analytics', 'Analytics', [
            str('gaMeasurementId', 'Google Analytics measurement ID', { description: 'G-… from Google Analytics → Admin → Data streams. Empty turns analytics and the cookie banner off.' }),
            str('hosts', 'Count visits on these domains', { list: true, description: 'Subdomains count too. Other hosts (localhost, github.io) load nothing.' }),
          ]),
          block('legal', 'Legal', [str('company'), str('cui'), str('register'), str('euid'), str('incorporated'), str('seat')]),
        ],
      },
      {
        name: 'home', label: 'Homepage', path: 'content/pages', format: 'json', match: { include: 'home' },
        ui: { allowedActions: { create: false, delete: false }, router: () => '/' },
        fields: [
          {
            type: 'object', name: 'sections', label: 'Sections', list: true,
            description: 'Drag to reorder. "Add item" picks a section type.',
            ui: { visualSelector: false },
            templates: homeSections,
          },
        ],
      },
      {
        name: 'process', label: 'Process page', path: 'content/pages', format: 'json', match: { include: 'process' },
        ui: { allowedActions: { create: false, delete: false }, router: () => '/process/' },
        fields: [
          block('hero', 'Header', [str('eyebrow'), str('title'), text('lede')]),
          text('hint', 'Note under the metro map'),
          block('how', 'Packages and steps', [str('eyebrow'), str('title'), text('intro'), list('packages', 'Packages', [str('name'), text('text')]), list('steps', 'Steps', [str('name'), str('when'), text('text')])]),
        ],
      },
      {
        name: 'audit', label: 'Free audit page', path: 'content/pages', format: 'json', match: { include: 'audit' },
        ui: { allowedActions: { create: false, delete: false }, router: () => '/audit/' },
        fields: [
          str('eyebrow'), str('title'), text('lede'),
          list('gets', 'What you get', [str('n'), text('text')]), text('keep'),
          str('forWho', 'Is this for you?', { list: true }),
          list('areas', 'Areas', [str('name'), text('text'), str('you', 'You get')]),
          list('steps', 'Steps', [str('name'), text('text'), str('time')]), text('howText'),
          str('report', 'Report contents', { list: true }), text('reportText'),
        ],
      },
      {
        name: 'legalPages', label: 'Legal pages', path: 'content/pages', format: 'md', match: { include: 'privacy' },
        ui: { allowedActions: { create: false, delete: false }, router: () => '/privacy/' },
        fields: [str('title', 'Title', { isTitle: true, required: true }), str('updated', 'Last updated (YYYY-MM-DD)'), { type: 'rich-text', name: 'body', label: 'Body', isBody: true }],
      },
    ],
  },
});
