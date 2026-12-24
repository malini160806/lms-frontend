export type ContentBlockType =
  | 'heading'
  | 'subheading'
  | 'paragraph'
  | 'image'
  | 'diagram'
  | 'formula'
  | 'table'
  | 'video'
  | 'important-note'
  | 'example'
  | 'objective-question'
  | 'conventional-problem'
  | 'solution'
  | 'summary'

export interface BaseBlock {
  id: string
  type: ContentBlockType
}

export interface HeadingBlock extends BaseBlock {
  type: 'heading' | 'subheading'
  text: string
}

export interface ParagraphBlock extends BaseBlock {
  type: 'paragraph'
  text: string
}

export interface ImageBlock extends BaseBlock {
  type: 'image' | 'diagram'
  src: string
  caption?: string
}

export interface FormulaBlock extends BaseBlock {
  type: 'formula'
  latex: string
  label?: string
}

export interface TableBlock extends BaseBlock {
  type: 'table'
  headers: string[]
  rows: string[][]
  caption?: string
}

export interface VideoBlock extends BaseBlock {
  type: 'video'
  url: string
  title: string
  durationSeconds: number
}

export interface NoteBlock extends BaseBlock {
  type: 'important-note' | 'summary'
  text: string
}

export interface ExampleBlock extends BaseBlock {
  type: 'example' | 'conventional-problem'
  prompt: string
  solutionText: string
}

export interface ObjectiveQuestionBlock extends BaseBlock {
  type: 'objective-question'
  questionId: string
}

export interface SolutionBlock extends BaseBlock {
  type: 'solution'
  text: string
}

export type ContentBlock =
  | HeadingBlock
  | ParagraphBlock
  | ImageBlock
  | FormulaBlock
  | TableBlock
  | VideoBlock
  | NoteBlock
  | ExampleBlock
  | ObjectiveQuestionBlock
  | SolutionBlock

export interface StudyMaterial {
  id: string
  topicId: string
  title: string
  blocks: ContentBlock[]
  estimatedReadMinutes: number
  lastUpdatedAt: string
  version: number
}

export interface ReadingProgress {
  materialId: string
  studentId: string
  lastBlockId: string
  percentComplete: number
  updatedAt: string
}

export interface Highlight {
  id: string
  materialId: string
  studentId: string
  blockId: string
  text: string
  color: string
  createdAt: string
}

export interface PersonalNote {
  id: string
  materialId: string
  studentId: string
  blockId: string
  text: string
  createdAt: string
}
