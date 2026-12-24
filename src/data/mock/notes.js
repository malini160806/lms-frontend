// Structured study content, keyed by topic id. Each entry is a list of typed
// content blocks rendered by NotesReaderPage - mirrors the admin "Study Content
// Editor" block model (text / bullets / formula / table / diagram / video).
export const notesByTopic = {
  'topic-som-2-1': [
    { type: 'heading', text: 'Cantilever Beam - Shear Force & Bending Moment' },
    {
      type: 'paragraph',
      text: 'A cantilever beam is fixed at one end and free at the other. Because the fixed end must resist both translation and rotation, the entire load carried by the beam is reacted there - this makes the fixed end the location of maximum shear force and maximum bending moment for most common loadings.',
    },
    { type: 'heading', text: 'Shear force diagram (SFD)' },
    {
      type: 'bullets',
      items: [
        'For a point load W at the free end, shear force is constant (= W) along the entire span.',
        'For a uniformly distributed load w per unit length, shear varies linearly from 0 at the free end to wL at the fixed end.',
        'The SFD is always a straight line (constant or linear) for these two standard cases.',
      ],
    },
    { type: 'formula', text: 'V(x) = W   (point load at free end, constant along span)' },
    { type: 'heading', text: 'Bending moment diagram (BMD)' },
    {
      type: 'paragraph',
      text: 'Bending moment at a section is the moment of all forces to one side of that section. For a cantilever with a tip load W, the moment grows linearly from zero at the free end to its maximum at the fixed support.',
    },
    { type: 'formula', text: 'M(x) = -W · x,  so  Mmax = W · L at the fixed support' },
    {
      type: 'table',
      headers: ['Loading', 'Max shear', 'Max bending moment'],
      rows: [
        ['Point load W at tip', 'W', 'W·L'],
        ['UDL w over full span', 'wL', 'wL²/2'],
      ],
    },
    { type: 'diagram', caption: 'Cantilever beam with a downward point load at the free end' },
    {
      type: 'paragraph',
      text: 'GATE tip: always sketch the SFD first (it is piecewise constant or linear), then integrate it to get the BMD - the area under the SFD between two sections equals the change in bending moment between them.',
    },
  ],
  'topic-som-1-2': [
    { type: 'heading', text: "Principal Stresses & Mohr's Circle" },
    {
      type: 'paragraph',
      text: 'At any point in a stressed body, there exists a pair of mutually perpendicular planes on which the shear stress is zero. The normal stresses on these planes are called principal stresses, and they represent the maximum and minimum normal stress at that point.',
    },
    { type: 'formula', text: 'σ1,2 = (σx + σy)/2 ± √[((σx − σy)/2)² + τxy²]' },
    { type: 'heading', text: "Constructing Mohr's circle" },
    {
      type: 'bullets',
      items: [
        'Plot the point (σx, τxy) and (σy, −τxy) on a σ–τ axis system.',
        'The line joining these two points is a diameter of the circle.',
        'The circle\'s centre lies at ((σx+σy)/2, 0) and its radius equals the maximum shear stress.',
      ],
    },
    { type: 'diagram', caption: "Mohr's circle construction for a general 2D stress state" },
    {
      type: 'paragraph',
      text: 'The maximum in-plane shear stress always equals the radius of the circle, and occurs on planes oriented 45° to the principal planes.',
    },
    { type: 'formula', text: 'τmax = √[((σx − σy)/2)² + τxy²]' },
  ],
}

const DEFAULT_NOTE = [
  { type: 'heading', text: 'Overview' },
  {
    type: 'paragraph',
    text: 'Detailed notes for this subtopic are being authored by the content team and will appear here shortly. In the meantime, use the Practice tab to attempt questions on this topic.',
  },
]

export function getNotesByTopic(topicId) {
  return notesByTopic[topicId] ?? DEFAULT_NOTE
}
