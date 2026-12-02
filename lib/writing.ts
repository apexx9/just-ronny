export type WritingBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string };

export interface WritingPost {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  content: WritingBlock[];
}

export const writingPosts: WritingPost[] = [
  {
    slug: 'quiet-language-of-materials',
    category: 'Material & atmosphere',
    title: 'The quiet language of materials',
    excerpt:
      'Texture, light, and tactility can give a place its character before a word is spoken.',
    content: [
      {
        type: 'paragraph',
        text: 'A material carries more than colour. Its grain, temperature, and weight shape the way a space is understood. Before a room is measured or described, it is felt: the coolness of stone, the softness of timber, the way a surface catches afternoon light.',
      },
      {
        type: 'heading',
        text: 'Begin with the senses',
      },
      {
        type: 'paragraph',
        text: 'Material choices become more meaningful when they respond to the experience a place should offer. A quiet room may need surfaces that absorb sound and soften light. A shared threshold may benefit from something durable that gains character through use. The choice starts with a question of atmosphere, not a catalogue.',
      },
      {
        type: 'paragraph',
        text: 'Light changes every material it touches. A rough surface reveals depth in a low sun; a smooth one reflects movement across the day. Considering those changes early makes the palette feel connected to its setting rather than simply applied to it.',
      },
      {
        type: 'heading',
        text: 'Let the palette stay honest',
      },
      {
        type: 'paragraph',
        text: 'A restrained palette gives each material room to speak. Repetition can create rhythm, while a single contrast can help mark a transition. The result feels considered when every surface has a reason to be there—and when the details support the larger experience instead of competing with it.',
      },
    ],
  },
  {
    slug: 'designing-for-the-everyday',
    category: 'People & place',
    title: 'Designing for the everyday',
    excerpt:
      'The ordinary routines of a place are often where thoughtful design matters most.',
    content: [
      {
        type: 'paragraph',
        text: 'Architecture is encountered in routines: arriving, waiting, gathering, finding a way through. These moments are easy to overlook when attention is fixed on a single view or a striking form, yet they shape how a place works every day.',
      },
      {
        type: 'heading',
        text: 'Pay attention to the ordinary',
      },
      {
        type: 'paragraph',
        text: 'A useful design process makes room for observation. Where do people naturally pause? Which routes feel intuitive, and where does movement become uncertain? Small decisions about thresholds, daylight, or the distance between shared spaces can make an environment easier to understand and more comfortable to use.',
      },
      {
        type: 'paragraph',
        text: 'Those decisions do not need to announce themselves. A clear entrance, a sheltered place to wait, or a view that helps orient someone can quietly improve an experience. The measure of success is not only how a space looks in a photograph, but how naturally it supports the life taking place within it.',
      },
      {
        type: 'heading',
        text: 'Leave room for change',
      },
      {
        type: 'paragraph',
        text: 'Everyday needs shift over time. Flexible spaces and durable choices help a project remain useful as those needs change. Designing for daily life means looking beyond opening day and considering the many ways a place may be shared, adapted, and made familiar.',
      },
    ],
  },
  {
    slug: 'value-of-restraint',
    category: 'Design process',
    title: 'The value of restraint',
    excerpt:
      'Restraint is not about removing character; it is about giving the essential ideas room to be seen.',
    content: [
      {
        type: 'paragraph',
        text: 'A project accumulates possibilities quickly. New materials, gestures, and details can each seem compelling on their own. Restraint offers a way to evaluate them together: does this choice strengthen the central idea, or does it pull attention somewhere else?',
      },
      {
        type: 'heading',
        text: 'Make each choice count',
      },
      {
        type: 'paragraph',
        text: 'Editing is an active part of design. It asks for a clear understanding of what matters most, then gives those elements enough space to be understood. Removing a competing gesture can make a material more legible or help a transition feel calmer. The work becomes more specific, not less expressive.',
      },
      {
        type: 'paragraph',
        text: 'Restraint also brings coherence. A smaller set of ideas can be carried through proportion, light, and detail, so each part feels related to the whole. This does not require every surface to match. It asks that contrast and variation serve a purpose.',
      },
      {
        type: 'heading',
        text: 'Keep space for discovery',
      },
      {
        type: 'paragraph',
        text: 'A considered project still leaves room for people to make their own discoveries. The aim is not to control every reading, but to create a strong enough framework for the place to feel clear, generous, and complete. Often, that clarity comes from knowing what not to add.',
      },
    ],
  },
];

export const getWritingPost = (slug: string) =>
  writingPosts.find((post) => post.slug === slug);

export const getReadingTime = (post: WritingPost) => {
  const wordCount = post.content
    .map((block) => block.text)
    .join(' ')
    .trim()
    .split(/\s+/).length;

  return `${Math.max(1, Math.ceil(wordCount / 200))} min read`;
};
