import { Waves } from 'lucide-react'

export function ContentBlockRenderer({ blocks }) {
  return (
    <div className="reader-content">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'heading':
            return <h2 key={i}>{block.text}</h2>
          case 'paragraph':
            return <p key={i}>{block.text}</p>
          case 'bullets':
            return (
              <ul key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            )
          case 'formula':
            return (
              <div key={i} className="reader-formula text-mono">
                {block.text}
              </div>
            )
          case 'table':
            return (
              <div key={i} className="reader-table-scroll">
                <table className="reader-table">
                  <thead>
                    <tr>
                      {block.headers.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => (
                          <td key={c}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'diagram':
            return (
              <div key={i} className="reader-diagram stack stack-sm text-center">
                <Waves size={48} strokeWidth={1.25} className="text-secondary" />
                <span className="text-secondary">{block.caption}</span>
              </div>
            )
          default:
            return null
        }
      })}
    </div>
  )
}
