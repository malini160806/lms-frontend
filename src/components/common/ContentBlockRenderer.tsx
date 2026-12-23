import { Lightbulb, PlayCircle } from 'lucide-react'
import type { ContentBlock } from '@/types'

export function ContentBlockRenderer({ block, id }: { block: ContentBlock; id?: string }) {
  switch (block.type) {
    case 'heading':
      return (
        <h2 id={id} className="content-block content-block-heading">
          {block.text}
        </h2>
      )
    case 'subheading':
      return (
        <h3 id={id} className="content-block content-block-subheading">
          {block.text}
        </h3>
      )
    case 'paragraph':
      return (
        <p id={id} className="content-block content-block-paragraph">
          {block.text}
        </p>
      )
    case 'image':
    case 'diagram':
      return (
        <figure id={id} className="content-block">
          <img src={block.src} alt={block.caption ?? ''} className="content-block-image" loading="lazy" />
          {block.caption && <figcaption className="content-block-image-caption">{block.caption}</figcaption>}
        </figure>
      )
    case 'formula':
      return (
        <div id={id} className="content-block content-block-formula">
          <code>{block.latex}</code>
        </div>
      )
    case 'table':
      return (
        <div id={id} className="content-block content-block-table-wrap">
          <table className="ui-table">
            <thead>
              <tr>
                {block.headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, idx) => (
                <tr key={idx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'video':
      return (
        <div id={id} className="content-block content-block-video">
          <PlayCircle className="empty-state-icon" />
        </div>
      )
    case 'important-note':
      return (
        <div id={id} className="content-block content-block-note">
          <Lightbulb className="ui-button-icon" />
          <span>{block.text}</span>
        </div>
      )
    case 'summary':
      return (
        <div id={id} className="content-block content-block-summary">
          <Lightbulb className="ui-button-icon" />
          <span>{block.text}</span>
        </div>
      )
    case 'example':
    case 'conventional-problem':
      return (
        <div id={id} className="content-block content-block-example">
          <span className="content-block-example-label">{block.type === 'example' ? 'Example' : 'Problem'}</span>
          <p className="content-block-paragraph">{block.prompt}</p>
          <span className="content-block-example-label">Solution</span>
          <p className="content-block-paragraph">{block.solutionText}</p>
        </div>
      )
    case 'solution':
      return (
        <div id={id} className="content-block content-block-example">
          <span className="content-block-example-label">Solution</span>
          <p className="content-block-paragraph">{block.text}</p>
        </div>
      )
    case 'objective-question':
      return null
    default:
      return null
  }
}
