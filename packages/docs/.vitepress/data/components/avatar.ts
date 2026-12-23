import type { ComponentDoc } from '../types';
import { snippets, unless } from './_util';

export const avatar: ComponentDoc = {
  slug: 'avatar',
  name: 'Avatar',
  category: 'Data Display',
  importName: 'Avatar',
  summary: 'A picture of a person, or their initials.',
  description:
    "A picture of a person or team, or their initials when there isn't one. The framework components also switch to the initials when an image fails to load.",
  cssFile: 'avatar.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'center',
      knobs: [
        {
          id: 'size',
          type: 'select',
          label: 'Size',
          options: ['xs', 'sm', 'md', 'lg', 'xl'],
          default: 'lg',
        },
        {
          id: 'shape',
          type: 'select',
          label: 'Shape',
          options: ['circle', 'square'],
          default: 'circle',
        },
      ],
      render: (v) => {
        const options = `${unless('md', 'data-hl-size', v.size)}${unless('circle', 'data-hl-shape', v.shape)}`;
        return `<span class="hl-avatar"${options}><img src="/avatars/ada.svg" alt="Ada Lovelace" /></span>
<span class="hl-avatar"${options} role="img" aria-label="Alan Turing">AT</span>`;
      },
      code: snippets({
        use: ['Avatar'],
        markup: (v) => {
          const options = `${unless('md', 'size', v.size)}${unless('circle', 'shape', v.shape)}`;
          return `<Avatar src="/avatars/ada.svg" alt="Ada Lovelace"${options}>AL</Avatar>
<Avatar role="img" aria-label="Alan Turing"${options}>AT</Avatar>`;
        },
      }),
    },
    {
      id: 'group',
      title: 'Avatar group',
      description: 'Overlap a few avatars, and count the rest.',
      layout: 'center',
      render: () =>
        `<div class="hl-avatar-group">
  <span class="hl-avatar"><img src="/avatars/grace.svg" alt="Grace Hopper" /></span>
  <span class="hl-avatar"><img src="/avatars/alan.svg" alt="Alan Turing" /></span>
  <span class="hl-avatar"><img src="/avatars/edsger.svg" alt="Edsger Dijkstra" /></span>
  <span class="hl-avatar" role="img" aria-label="Three more people">+3</span>
</div>`,
      code: snippets({
        use: ['Avatar', 'AvatarGroup'],
        markup: () =>
          `<AvatarGroup>
  <Avatar src="/avatars/grace.svg" alt="Grace Hopper">GH</Avatar>
  <Avatar src="/avatars/alan.svg" alt="Alan Turing">AT</Avatar>
  <Avatar src="/avatars/edsger.svg" alt="Edsger Dijkstra">ED</Avatar>
  <Avatar role="img" aria-label="Three more people">+3</Avatar>
</AvatarGroup>`,
      }),
    },
  ],
  props: [
    {
      name: 'src',
      type: 'string',
      description: "The image. If it's missing or fails to load, the content shows instead.",
    },
    {
      name: 'alt',
      type: 'string',
      default: `''`,
      description: 'Who or what is in the image.',
    },
    {
      name: 'fallback',
      type: 'ReactNode',
      only: ['react'],
      description: 'Another way to pass the initials. Children work too.',
    },
    {
      name: 'size',
      type: `'xs' | 'sm' | 'md' | 'lg' | 'xl'`,
      default: `'md'`,
      description: 'Width and height.',
    },
    {
      name: 'shape',
      type: `'circle' | 'square'`,
      default: `'circle'`,
      description: 'Circles suit people. Squares suit teams and projects.',
    },
  ],
  tokens: [
    { name: '--hl-surface-3', description: 'Background behind initials.' },
    { name: '--hl-fg', description: 'Initials.' },
    { name: '--hl-radius-full', description: 'Corner radius of a circle.' },
    { name: '--hl-radius-lg', description: 'Corner radius of a square.' },
  ],
  a11y: [
    "When the name is already next to the picture, use an empty `alt` so it isn't read twice.",
    'Initials on their own don\'t say much. Give them a name with `role="img"` and an `aria-label`.',
  ],
  related: ['badge', 'card', 'skeleton'],
};
