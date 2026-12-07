// TinaCMS schema. Tina edits the same Markdown and JSON files the site reads at build time.
// Local editing: `npm run dev`, then open http://localhost:3000/admin/index.html
// Editing on the live site needs a Tina Cloud project: set NEXT_PUBLIC_TINA_CLIENT_ID and TINA_TOKEN (see README).
// `ui.router` tells the admin which page shows a document, so it opens a live preview you can click to edit.
import { defineConfig } from 'tinacms';

const str = (name: string, label = name, extra: object = {}) => ({ type: 'string' as const, name, label, ...extra });
const text = (name: string, label = name) => str(name, label, { ui: { component: 'textarea' } });
const list = (name: string, label: string, fields: any[]) => ({ type: 'object' as const, name, label, list: true, fields });
const block = (name: string, label: string, fields: any[]) => ({ type: 'object' as const, name, label, fields });

// Homepage sections. Each template has a component in src/components/blocks/ with the same name.
// The first group is the homepage as designed; the second is general-purpose, for new content.
const bg = str('background', 'Background', { options: [{ value: 'white', label: 'White' }, { value: 'paper', label: 'Light grey' }, { value: 'navy', label: 'Navy' }] });
const anchor = str('anchor', 'Anchor', { description: 'Optional. Lets links jump here, e.g. "pricing" for /#pricing.' });
const rich = (name: string, label: string) => ({ type: 'rich-text' as const, name, label });
const labelled = (prefix: string, key = 'title') => ({ itemProps: (item: any) => ({ label: item?.[key] ? `${prefix}: ${item[key]}` : prefix }) });

const homeSections: any[] = [
  {
    name: 'hero', label: 'Hero (with live event stream)', ui: labelled('Hero'),
    fields: [str('parent', 'Parent badge'), str('title', 'Title'), str('titleAccent', 'Title, coral part'), text('lede', 'Lede'), text('canvasLabel', 'Animation description for screen readers'), list('facts', 'Facts', [str('value'), str('label')])],
  },
  {
    name: 'offers', label: 'Offers', ui: labelled('Offers'),
    fields: [
      str('eyebrow'), str('title'), text('intro'),
      list('items', 'Offers', [str('id', 'Metro line id', { options: ['new', 'existing', 'team'] }), str('name'), text('situation'), text('text'), text('get', 'You get'), str('who', 'For')]),
      block('addons', 'Add-ons', [str('title'), list('items', 'Add-ons', [str('name'), text('text')])]),
    ],
  },
  { name: 'expertise', label: 'What we build with', ui: labelled('What we build with'), fields: [str('eyebrow'), str('title'), text('intro'), list('groups', 'Groups', [str('name'), str('items', 'Technologies')])] },
  {
    name: 'work', label: 'Own product and case studies', ui: labelled('Work'),
    fields: [
      str('eyebrow'), str('title'),
      block('product', 'Own product', [str('name'), text('text'), str('url'), str('linkLabel'), list('numbers', 'Numbers', [str('value'), str('label')]), str('source')]),
      list('cases', 'Case studies', [str('metric'), str('unit'), str('title'), str('built'), str('result'), str('stack'), str('by')]),
    ],
  },
  { name: 'route', label: 'Route (metro map)', ui: labelled('Route'), fields: [str('eyebrow'), str('title'), text('intro')] },
  { name: 'faq', label: 'FAQ', ui: labelled('FAQ'), fields: [str('eyebrow'), str('title'), list('items', 'Questions', [str('q', 'Question'), text('a', 'Answer')])] },
  {
    name: 'contact', label: 'Contact and audit form', ui: labelled('Contact'),
    fields: [str('eyebrow', 'Eyebrow', { description: 'Leave the three fields empty to use Site settings → Contact section.' }), str('title'), text('text')],
  },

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
        ui: { router: ({ document }: any) => ((document._values ?? document).draft ? undefined : `/insights/${document._sys.filename}/`) },
        fields: [
          str('title', 'Title', { isTitle: true, required: true }),
          str('category', 'Category'),
          str('badge', 'Badge'),
          text('summary', 'Summary'),
          str('author', 'Author'),
          { type: 'number', name: 'readTime', label: 'Minutes to read' },
          { type: 'number', name: 'order', label: 'Order' },
          { type: 'boolean', name: 'draft', label: 'Draft (shows as "coming soon", no page)' },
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
