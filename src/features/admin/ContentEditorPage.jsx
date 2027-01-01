import { useState } from 'react'
import { toast } from 'react-toastify'
import { Plus, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, History, Save, FileText } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useContentStore, BLOCK_TYPES } from '@/store/contentStore'
import { getAllTopics, getSubjectById } from '@/data/mock/subjects'
import { ContentBlockRenderer } from '@/components/common/ContentBlockRenderer'
import { Button } from '@/components/ui/Button'

export default function ContentEditorPage() {
  const topics = getAllTopics()
  const [topicId, setTopicId] = useState(topics[0]?.id)
  const [showPreview, setShowPreview] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [pendingRemoveKey, setPendingRemoveKey] = useState(null)
  const {
    getBlocks, addBlock, removeBlock, updateBlockText, updateBlockItems, reorderBlock,
    isVisible, toggleVisibility, saveVersion, restoreVersion, history,
  } = useContentStore()

  const blocks = getBlocks(topicId)
  const topic = topics.find((t) => t.id === topicId)
  const versions = history[topicId] ?? []

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={FileText} title="Study Content Editor" subtitle="Author and review structured lesson content" />

      <div className="row row-gap-md row-wrap">
        <select className="select admin-content-topic-select" value={topicId} onChange={(e) => setTopicId(e.target.value)}>
          {topics.map((t) => <option key={t.id} value={t.id}>{getSubjectById(t.subjectId)?.name} · {t.name}</option>)}
        </select>
        <label className="checkbox-row">
          <input type="checkbox" checked={isVisible(topicId)} onChange={() => toggleVisibility(topicId)} />
          Visible to students
        </label>
        <Button variant="secondary" onClick={() => setShowPreview((v) => !v)}>
          {isVisible(topicId) ? <Eye size={14} /> : <EyeOff size={14} />} {showPreview ? 'Hide preview' : 'Preview'}
        </Button>
        <Button variant="secondary" onClick={() => setShowHistory((v) => !v)}><History size={14} /> Version history</Button>
        <Button onClick={() => { saveVersion(topicId); toast.success('Version saved') }}><Save size={14} /> Save version</Button>
      </div>

      {showHistory && (
        <div className="card stack stack-sm">
          <span className="text-caption">Version history for {topic?.name}</span>
          {versions.length === 0 ? (
            <p className="text-secondary">No saved versions yet.</p>
          ) : (
            versions.map((v, i) => (
              <div key={v.savedAt} className="row-between">
                <span className="text-secondary">{new Date(v.savedAt).toLocaleString()}</span>
                <Button size="sm" variant="secondary" onClick={() => { restoreVersion(topicId, i); toast.success('Version restored') }}>Restore</Button>
              </div>
            ))
          )}
        </div>
      )}

      {showPreview ? (
        <div className="card">
          <ContentBlockRenderer blocks={blocks} />
        </div>
      ) : (
        <div className="card stack stack-md">
          {blocks.map((block, i) => (
            <div key={block.id ?? i} className="card stack stack-sm">
              <div className="row-between">
                <span className="chip chip--primary">{block.type}</span>
                <div className="row row-gap-sm">
                  <button className="btn btn-icon btn-ghost" onClick={() => reorderBlock(topicId, i, -1)}><ArrowUp size={14} /></button>
                  <button className="btn btn-icon btn-ghost" onClick={() => reorderBlock(topicId, i, 1)}><ArrowDown size={14} /></button>
                  <button className="btn btn-icon btn-ghost" onClick={() => setPendingRemoveKey(`${block.id ?? i}`)}><Trash2 size={14} /></button>
                </div>
              </div>
              {['text', 'formula', 'heading', 'paragraph'].includes(block.type) ? (
                <textarea
                  className="textarea"
                  value={block.text ?? ''}
                  onChange={(e) => updateBlockText(topicId, i, e.target.value)}
                />
              ) : block.type === 'bullets' ? (
                <textarea
                  className="textarea"
                  placeholder="One bullet point per line"
                  value={(block.items ?? []).join('\n')}
                  onChange={(e) => updateBlockItems(topicId, i, e.target.value)}
                />
              ) : block.type === 'table' ? (
                <span className="text-secondary">Table block - authoring is view-only in this build.</span>
              ) : (
                <span className="text-secondary">{block.caption ?? `${block.type} resource - authoring is view-only in this build.`}</span>
              )}
            </div>
          ))}

          <div className="row row-gap-sm row-wrap">
            {BLOCK_TYPES.map((type) => (
              <button key={type} className="chip" onClick={() => addBlock(topicId, type)}>
                <Plus size={12} /> Add {type}
              </button>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingRemoveKey}
        title="Remove this content block?"
        description="This cannot be undone."
        confirmLabel="Remove block"
        onCancel={() => setPendingRemoveKey(null)}
        onConfirm={() => {
          removeBlock(topicId, pendingRemoveKey)
          setPendingRemoveKey(null)
        }}
      />
    </div>
  )
}
