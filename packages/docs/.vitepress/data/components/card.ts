import type { ComponentDoc } from '../types';
import { attr, snippets } from './_util';

export const card: ComponentDoc = {
  slug: 'card',
  name: 'Card',
  category: 'Data Display',
  importName: 'Card',
  summary: 'A bordered surface for related content.',
  description:
    'A bordered surface for one thing and everything about it, with an optional header, body, and footer.',
  cssFile: 'card.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      description:
        'An interactive card lifts on hover and shows a focus ring when the link inside it has focus.',
      layout: 'column',
      knobs: [{ id: 'interactive', type: 'boolean', label: 'Interactive', default: false }],
      render: (v) =>
        `<div class="hl-card"${attr('data-hl-interactive', v.interactive)}>
  <div class="hl-card-header">
    <h3 class="hl-card-title"><a href="#demo-playground">Starter plan</a></h3>
    <p class="hl-card-description">For your first few projects.</p>
  </div>
  <div class="hl-card-body">Three projects, 5 GB of storage, and email support.</div>
  <div class="hl-card-footer">$9 a month</div>
</div>`,
      code: snippets({
        use: ['Card', 'CardBody', 'CardDescription', 'CardFooter', 'CardHeader', 'CardTitle'],
        markup: (v) =>
          `<Card${attr('interactive', v.interactive)}>
  <CardHeader>
    <CardTitle>
      <a href="/plans/starter">Starter plan</a>
    </CardTitle>
    <CardDescription>For your first few projects.</CardDescription>
  </CardHeader>
  <CardBody>Three projects, 5 GB of storage, and email support.</CardBody>
  <CardFooter>$9 a month</CardFooter>
</Card>`,
      }),
    },
  ],
  props: [
    {
      name: 'interactive',
      type: 'boolean',
      default: 'false',
      description: 'Add hover, press, and focus styles for a card that leads somewhere.',
    },
  ],
  tokens: [
    { name: '--hl-surface', description: 'Card background.' },
    { name: '--hl-surface-2', description: 'Footer background.' },
    { name: '--hl-border', description: 'Card border.' },
    { name: '--hl-radius-xl', description: 'Corner radius.' },
    { name: '--hl-shadow-sm', description: 'Shadow at rest.' },
    { name: '--hl-shadow-md', description: 'Shadow of a hovered interactive card.' },
  ],
  a11y: [
    'Put the link in the title. Wrapping the whole card in a link makes a screen reader read all of it as one long link.',
    'The `interactive` option only changes the look. The link inside is what makes the card work.',
    'Pick a heading level for the title that fits the page around it.',
  ],
  related: ['avatar', 'badge', 'skeleton'],
};
