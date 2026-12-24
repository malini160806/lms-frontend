// Civil Engineering subject taxonomy shared across syllabus, notes, practice and tests.
// Hierarchy: Subject -> Unit -> Topic -> Subtopic

export const subjects = [
  {
    id: 'sub-som',
    name: 'Strength of Materials',
    icon: 'folder',
    color: 'folder',
    units: [
      {
        id: 'unit-som-1',
        name: 'Stress and Strain',
        topics: [
          {
            id: 'topic-som-1-1',
            name: 'Simple Stress & Strain',
            subtopics: [
              { id: 'sub-som-1-1-1', name: "Young's Modulus" },
              { id: 'sub-som-1-1-2', name: 'Poisson Ratio' },
            ],
          },
          {
            id: 'topic-som-1-2',
            name: 'Principal Stress & Mohr\'s Circle',
            subtopics: [
              { id: 'sub-som-1-2-1', name: 'Principal Stresses' },
              { id: 'sub-som-1-2-2', name: "Mohr's Circle Construction" },
            ],
          },
        ],
      },
      {
        id: 'unit-som-2',
        name: 'Shear Force & Bending Moment',
        topics: [
          {
            id: 'topic-som-2-1',
            name: 'Cantilever Beam',
            subtopics: [
              { id: 'sub-som-2-1-1', name: 'Shear Force Diagrams' },
              { id: 'sub-som-2-1-2', name: 'Bending Moment Diagrams' },
            ],
          },
          {
            id: 'topic-som-2-2',
            name: 'Simply Supported Beam',
            subtopics: [{ id: 'sub-som-2-2-1', name: 'Point & Distributed Loads' }],
          },
        ],
      },
    ],
  },
  {
    id: 'sub-sa',
    name: 'Structural Analysis',
    icon: 'assignment',
    color: 'assignment',
    units: [
      {
        id: 'unit-sa-1',
        name: 'Determinate Structures',
        topics: [
          {
            id: 'topic-sa-1-1',
            name: 'Trusses',
            subtopics: [{ id: 'sub-sa-1-1-1', name: 'Method of Joints' }],
          },
        ],
      },
      {
        id: 'unit-sa-2',
        name: 'Indeterminate Structures',
        topics: [
          {
            id: 'topic-sa-2-1',
            name: 'Slope Deflection Method',
            subtopics: [{ id: 'sub-sa-2-1-1', name: 'Fixed End Moments' }],
          },
        ],
      },
    ],
  },
  {
    id: 'sub-fm',
    name: 'Fluid Mechanics',
    icon: 'video',
    color: 'video',
    units: [
      {
        id: 'unit-fm-1',
        name: 'Fluid Statics & Dynamics',
        topics: [
          {
            id: 'topic-fm-1-1',
            name: "Bernoulli's Equation",
            subtopics: [{ id: 'sub-fm-1-1-1', name: 'Energy Conservation in Flow' }],
          },
          {
            id: 'topic-fm-1-2',
            name: 'Flow Through Pipes',
            subtopics: [{ id: 'sub-fm-1-2-1', name: 'Darcy-Weisbach Equation' }],
          },
        ],
      },
    ],
  },
  {
    id: 'sub-sur',
    name: 'Surveying',
    icon: 'notes',
    color: 'notes',
    units: [
      {
        id: 'unit-sur-1',
        name: 'Levelling & Distance Measurement',
        topics: [
          {
            id: 'topic-sur-1-1',
            name: 'Levelling Methods',
            subtopics: [{ id: 'sub-sur-1-1-1', name: 'Reduced Levels' }],
          },
        ],
      },
    ],
  },
  {
    id: 'sub-geo',
    name: 'Geotechnical Engineering',
    icon: 'test',
    color: 'test',
    units: [
      {
        id: 'unit-geo-1',
        name: 'Soil Mechanics',
        topics: [
          {
            id: 'topic-geo-1-1',
            name: 'Soil Consolidation',
            subtopics: [{ id: 'sub-geo-1-1-1', name: 'Terzaghi Theory' }],
          },
        ],
      },
    ],
  },
  {
    id: 'sub-rcc',
    name: 'Reinforced Concrete',
    icon: 'course',
    color: 'course',
    units: [
      {
        id: 'unit-rcc-1',
        name: 'Design of Beams',
        topics: [
          {
            id: 'topic-rcc-1-1',
            name: 'Limit State of Collapse',
            subtopics: [{ id: 'sub-rcc-1-1-1', name: 'Flexure Design' }],
          },
        ],
      },
    ],
  },
  {
    id: 'sub-te',
    name: 'Transportation Engineering',
    icon: 'chat',
    color: 'chat',
    units: [
      {
        id: 'unit-te-1',
        name: 'Highway Engineering',
        topics: [
          {
            id: 'topic-te-1-1',
            name: 'Pavement Design',
            subtopics: [{ id: 'sub-te-1-1-1', name: 'Flexible Pavement' }],
          },
        ],
      },
    ],
  },
]

export function getSubjectById(id) {
  return subjects.find((s) => s.id === id)
}

export function getAllTopics() {
  return subjects.flatMap((subject) =>
    subject.units.flatMap((unit) =>
      unit.topics.map((topic) => ({ ...topic, subjectId: subject.id, unitId: unit.id })),
    ),
  )
}
