import type { ContentBlock, StudyMaterial } from '@/types'
import { chapters, subjects, topics } from './courses'

function genericBlocks(subjectName: string, chapterName: string, topicName: string): ContentBlock[] {
  return [
    { id: 'b1', type: 'heading', text: topicName.split(':')[0] },
    {
      id: 'b2',
      type: 'paragraph',
      text: `This section covers ${topicName.split(':')[1]?.trim().toLowerCase() ?? topicName.toLowerCase()} as part of ${chapterName} in ${subjectName}. Understanding these fundamentals is essential for both objective and conventional questions asked in GATE, TNPSC AE and TRB examinations.`,
    },
    { id: 'b3', type: 'subheading', text: 'Key Concepts' },
    {
      id: 'b4',
      type: 'paragraph',
      text: `Focus on the governing assumptions, standard formulae and typical failure/limiting conditions associated with this topic. Pay close attention to units and sign conventions, since these are common sources of error in numerical problems.`,
    },
    {
      id: 'b5',
      type: 'formula',
      latex: '\\sigma = \\dfrac{P}{A}, \\quad \\varepsilon = \\dfrac{\\delta}{L}, \\quad E = \\dfrac{\\sigma}{\\varepsilon}',
      label: 'Governing relationship',
    },
    {
      id: 'b6',
      type: 'important-note',
      text: `Important: Examiners frequently test boundary conditions and unit conversions related to ${chapterName}. Revise this before attempting the chapter test.`,
    },
    {
      id: 'b7',
      type: 'example',
      prompt: `A standard numerical problem on ${chapterName.toLowerCase()} with given boundary conditions. Determine the required engineering quantity.`,
      solutionText:
        'Apply the governing equation with the given values, carefully substituting units. Step 1: identify knowns. Step 2: apply the formula. Step 3: solve for the unknown and verify the result against expected physical limits.',
    },
    {
      id: 'b8',
      type: 'summary',
      text: `Summary: ${topicName} builds the foundation for solving numerical and conceptual questions in ${subjectName}. Revisit the formula sheet before every test attempt.`,
    },
  ]
}

export const studyMaterials: StudyMaterial[] = topics.map((topic, idx) => {
  const chapter = chapters.find((c) => c.id === topic.chapterId)!
  const subject = subjects.find((s) => s.id === chapter.subjectId)!
  return {
    id: `material-${topic.id}`,
    topicId: topic.id,
    title: topic.name,
    blocks: genericBlocks(subject.name, chapter.name, topic.name),
    estimatedReadMinutes: 12 + (idx % 10),
    lastUpdatedAt: '2026-10-15T00:00:00Z',
    version: 1,
  }
})

export function getMaterialByTopic(topicId: string) {
  return studyMaterials.find((m) => m.topicId === topicId)
}
