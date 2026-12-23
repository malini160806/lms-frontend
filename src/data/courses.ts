import type { Batch, Chapter, Course, Enrollment, Subject, Topic } from '@/types'

export const SUBJECT_TEMPLATES = [
  {
    name: 'Strength of Materials',
    chapters: ['Stress and Strain', 'Shear Force and Bending Moment', 'Deflection of Beams', 'Torsion of Shafts'],
  },
  {
    name: 'Geotechnical Engineering',
    chapters: ['Soil Classification', 'Soil Permeability and Seepage', 'Compaction and Consolidation', 'Shear Strength of Soil'],
  },
  {
    name: 'Structural Analysis',
    chapters: ['Determinacy and Stability', 'Analysis of Trusses', 'Slope Deflection Method', 'Moment Distribution Method'],
  },
  {
    name: 'Building Materials and Construction',
    chapters: ['Cement and Concrete', 'Bricks and Masonry', 'Timber and Steel', 'Construction Techniques'],
  },
  {
    name: 'Fluid Mechanics',
    chapters: ['Fluid Properties and Statics', 'Fluid Kinematics', 'Flow Through Pipes', 'Open Channel Flow'],
  },
  {
    name: 'Environmental Engineering',
    chapters: ['Water Demand and Quality', 'Water Treatment', 'Wastewater Treatment', 'Solid Waste Management'],
  },
  {
    name: 'Transportation Engineering',
    chapters: ['Highway Geometric Design', 'Pavement Design', 'Traffic Engineering', 'Railway Engineering'],
  },
  {
    name: 'Surveying',
    chapters: ['Chain and Compass Surveying', 'Levelling', 'Theodolite Surveying', 'Curves and GPS'],
  },
  {
    name: 'Reinforced Cement Concrete',
    chapters: ['Working Stress Method', 'Limit State Method', 'Design of Beams and Slabs', 'Design of Columns and Footings'],
  },
  {
    name: 'Steel Structures',
    chapters: ['Bolted and Welded Connections', 'Design of Tension Members', 'Design of Compression Members', 'Design of Beams'],
  },
  {
    name: 'Engineering Mathematics',
    chapters: ['Linear Algebra', 'Calculus', 'Differential Equations', 'Probability and Statistics'],
  },
] as const

const TOPIC_NAME_POOL = [
  'Fundamentals and Definitions',
  'Key Theorems and Derivations',
  'Numerical Problem Solving',
  'Previous Year Trends',
]

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export const subjects: Subject[] = []
export const chapters: Chapter[] = []
export const topics: Topic[] = []

SUBJECT_TEMPLATES.forEach((tmpl, sIdx) => {
  const subjectId = `subj-${sIdx + 1}`
  const chapterIds: string[] = []

  tmpl.chapters.forEach((chapterName, cIdx) => {
    const chapterId = `${subjectId}-ch-${cIdx + 1}`
    chapterIds.push(chapterId)
    const topicIds: string[] = []
    const topicCount = cIdx % 2 === 0 ? 3 : 2

    for (let tIdx = 0; tIdx < topicCount; tIdx++) {
      const topicId = `${chapterId}-tp-${tIdx + 1}`
      topicIds.push(topicId)
      topics.push({
        id: topicId,
        chapterId,
        name: `${chapterName}: ${TOPIC_NAME_POOL[tIdx % TOPIC_NAME_POOL.length]}`,
        order: tIdx + 1,
        hasNotes: true,
        hasVideo: tIdx % 2 === 0,
        practiceQuestionCount: 6 + ((sIdx + cIdx + tIdx) % 5),
        isLocked: sIdx > 1 && cIdx > 2 && tIdx > 1,
        status: 'published',
      })
    }

    chapters.push({
      id: chapterId,
      subjectId,
      name: chapterName,
      description: `Core concepts, derivations and numerical practice for ${chapterName.toLowerCase()} in ${tmpl.name}.`,
      order: cIdx + 1,
      topicIds,
      status: 'published',
      estimatedMinutes: 90 + cIdx * 15,
    })
  })

  subjects.push({
    id: subjectId,
    courseId: 'course-1',
    name: tmpl.name,
    description: `Complete coverage of ${tmpl.name} as per GATE, TNPSC AE and TRB civil engineering syllabus.`,
    order: sIdx + 1,
    chapterIds,
    status: 'published',
  })
})

export const courses: Course[] = [
  {
    id: 'course-1',
    title: 'GATE Civil Engineering 2026',
    description:
      'Comprehensive GATE CE preparation covering all core subjects with structured notes, practice questions and full-length mock tests.',
    examCategory: 'GATE',
    thumbnailUrl: '/assets/images/course-gate-ce.svg',
    subjectIds: subjects.map((s) => s.id),
    facultyIds: ['faculty-1', 'faculty-2', 'faculty-3'],
    validityDays: 365,
    status: 'published',
    entityStatus: 'active',
    createdAt: '2026-01-05T00:00:00Z',
    updatedAt: '2026-11-01T00:00:00Z',
    studentCount: 18,
    price: 7999,
  },
  {
    id: 'course-2',
    title: 'TNPSC AE Civil Engineering',
    description:
      'Focused preparation for TNPSC Assistant Engineer exam with subject-wise notes aligned to the TNPSC syllabus and previous year papers.',
    examCategory: 'TNPSC AE',
    thumbnailUrl: '/assets/images/course-tnpsc-ae.svg',
    subjectIds: subjects.slice(0, 8).map((s) => s.id),
    facultyIds: ['faculty-2', 'faculty-4'],
    validityDays: 270,
    status: 'published',
    entityStatus: 'active',
    createdAt: '2026-02-10T00:00:00Z',
    updatedAt: '2026-10-20T00:00:00Z',
    studentCount: 7,
    price: 5999,
  },
  {
    id: 'course-3',
    title: 'TRB Polytechnic Lecturer - Civil',
    description:
      'In-depth subject preparation for TRB Polytechnic Lecturer recruitment with emphasis on teaching concepts and applied problems.',
    examCategory: 'TRB',
    thumbnailUrl: '/assets/images/course-trb.svg',
    subjectIds: subjects.slice(0, 9).map((s) => s.id),
    facultyIds: ['faculty-1', 'faculty-5'],
    validityDays: 300,
    status: 'published',
    entityStatus: 'active',
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-09-15T00:00:00Z',
    studentCount: 4,
    price: 6499,
  },
  {
    id: 'course-4',
    title: 'GATE CE Previous Year Crash Course',
    description:
      'A fast-paced revision course built entirely around previous 15 years of GATE Civil Engineering questions, ideal for final revision.',
    examCategory: 'GATE',
    thumbnailUrl: '/assets/images/course-gate-pyq.svg',
    subjectIds: subjects.map((s) => s.id),
    facultyIds: ['faculty-3'],
    validityDays: 120,
    status: 'published',
    entityStatus: 'active',
    createdAt: '2026-06-01T00:00:00Z',
    updatedAt: '2026-11-20T00:00:00Z',
    studentCount: 1,
    price: 2999,
  },
]

export const batches: Batch[] = [
  {
    id: 'batch-1',
    name: 'GATE CE 2026 - Morning Batch',
    courseId: 'course-1',
    facultyIds: ['faculty-1', 'faculty-2'],
    capacity: 40,
    studentIds: [],
    startDate: '2026-01-10T00:00:00Z',
    endDate: '2027-01-10T00:00:00Z',
    status: 'ongoing',
  },
  {
    id: 'batch-2',
    name: 'GATE CE 2026 - Evening Batch',
    courseId: 'course-1',
    facultyIds: ['faculty-3'],
    capacity: 40,
    studentIds: [],
    startDate: '2026-01-15T00:00:00Z',
    endDate: '2027-01-15T00:00:00Z',
    status: 'ongoing',
  },
  {
    id: 'batch-3',
    name: 'TNPSC AE 2026 Batch',
    courseId: 'course-2',
    facultyIds: ['faculty-2', 'faculty-4'],
    capacity: 30,
    studentIds: [],
    startDate: '2026-02-15T00:00:00Z',
    endDate: '2026-12-15T00:00:00Z',
    status: 'ongoing',
  },
  {
    id: 'batch-4',
    name: 'TRB Polytechnic Batch',
    courseId: 'course-3',
    facultyIds: ['faculty-1', 'faculty-5'],
    capacity: 25,
    studentIds: [],
    startDate: '2026-03-05T00:00:00Z',
    endDate: '2026-12-05T00:00:00Z',
    status: 'ongoing',
  },
  {
    id: 'batch-5',
    name: 'GATE PYQ Crash Batch',
    courseId: 'course-4',
    facultyIds: ['faculty-3'],
    capacity: 50,
    studentIds: [],
    startDate: '2026-06-05T00:00:00Z',
    endDate: '2026-12-31T00:00:00Z',
    status: 'ongoing',
  },
]

export const enrollments: Enrollment[] = []

export function getSubjectById(id: string) {
  return subjects.find((s) => s.id === id)
}
export function getChapterById(id: string) {
  return chapters.find((c) => c.id === id)
}
export function getTopicById(id: string) {
  return topics.find((t) => t.id === id)
}
export function getChaptersBySubject(subjectId: string) {
  return chapters.filter((c) => c.subjectId === subjectId).sort((a, b) => a.order - b.order)
}
export function getTopicsByChapter(chapterId: string) {
  return topics.filter((t) => t.chapterId === chapterId).sort((a, b) => a.order - b.order)
}
export function getSubjectsByCourse(courseId: string) {
  const course = courses.find((c) => c.id === courseId)
  if (!course) return []
  return subjects.filter((s) => course.subjectIds.includes(s.id)).sort((a, b) => a.order - b.order)
}

export { slug }
