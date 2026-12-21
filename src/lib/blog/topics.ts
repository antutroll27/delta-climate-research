/** The fixed list of blog topics: frontmatter value → label shown on the page and used as `articleSection`. */
export const TOPICS = {
  'urban-heat': 'Urban heat',
  'blue-carbon': 'Blue carbon',
  'embodied-carbon': 'Embodied carbon',
  'climate-risk': 'Climate risk',
  'policy': 'Policy',
  'geospatial': 'Geospatial',
  'field-notes': 'Field notes',
} as const;

export type TopicKey = keyof typeof TOPICS;
export const TOPIC_KEYS = Object.keys(TOPICS) as [TopicKey, ...TopicKey[]];
