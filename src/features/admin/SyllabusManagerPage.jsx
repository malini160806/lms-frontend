import { useState } from 'react'
import { toast } from 'react-toastify'
import { ChevronDown, ChevronRight, ArrowUp, ArrowDown, Plus, CheckCircle2 } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { useSyllabusStore } from '@/store/syllabusStore'
import { Button } from '@/components/ui/Button'

export default function SyllabusManagerPage() {
  const { subjects, toggleSubjectActive, toggleUnitActive, toggleTopicActive, addTopic, reorderTopic } = useSyllabusStore()
  const [expanded, setExpanded] = useState({})
  const [newTopicName, setNewTopicName] = useState({})

  function toggle(key) {
    setExpanded((e) => ({ ...e, [key]: !e[key] }))
  }

  return (
    <div className="stack stack-lg">
      <AdminTopbar title="Syllabus Manager" subtitle="Subject → Unit → Topic → Subtopic hierarchy" />

      <div className="stack stack-md">
        {subjects.map((subject) => (
          <div key={subject.id} className="card stack stack-sm">
            <div className="syllabus-admin-row row-between">
              <button className="row row-gap-sm" style={{ background: 'none', border: 'none', cursor: 'pointer', flex: 1 }} onClick={() => toggle(subject.id)}>
                {expanded[subject.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <span className="text-body" style={{ fontWeight: 700 }}>{subject.name}</span>
                {subject.confirmed && (
                  <span className="chip chip--success"><CheckCircle2 size={12} /> Confirmed by {subject.confirmedBy} · {subject.confirmedDate}</span>
                )}
              </button>
              <div className="syllabus-admin-actions row row-gap-sm">
                <label className="checkbox-row">
                  <input type="checkbox" checked={subject.active} onChange={() => toggleSubjectActive(subject.id)} /> Active
                </label>
              </div>
            </div>

            {expanded[subject.id] && (
              <div className="stack stack-md" style={{ paddingLeft: 'var(--space-6)' }}>
                {subject.units.map((unit) => (
                  <div key={unit.id} className="stack stack-sm">
                    <div className="syllabus-admin-row row-between">
                      <button className="row row-gap-sm" style={{ background: 'none', border: 'none', cursor: 'pointer', flex: 1 }} onClick={() => toggle(unit.id)}>
                        {expanded[unit.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        <span className="text-secondary" style={{ fontWeight: 700 }}>{unit.name}</span>
                      </button>
                      <label className="checkbox-row">
                        <input type="checkbox" checked={unit.active} onChange={() => toggleUnitActive(subject.id, unit.id)} /> Has topics
                      </label>
                    </div>

                    {expanded[unit.id] && (
                      <div className="stack stack-sm" style={{ paddingLeft: 'var(--space-6)' }}>
                        {unit.topics.map((topic, i) => (
                          <div key={topic.id} className="syllabus-admin-row row-between">
                            <span style={{ flex: 1 }}>{topic.name}</span>
                            <div className="syllabus-admin-actions row row-gap-sm">
                              <button className="btn btn-icon btn-ghost" onClick={() => reorderTopic(subject.id, unit.id, i, -1)}><ArrowUp size={14} /></button>
                              <button className="btn btn-icon btn-ghost" onClick={() => reorderTopic(subject.id, unit.id, i, 1)}><ArrowDown size={14} /></button>
                              <label className="checkbox-row">
                                <input type="checkbox" checked={topic.active} onChange={() => toggleTopicActive(subject.id, unit.id, topic.id)} /> Active
                              </label>
                            </div>
                          </div>
                        ))}
                        <div className="row row-gap-sm">
                          <input
                            className="input"
                            placeholder="New topic name"
                            value={newTopicName[unit.id] ?? ''}
                            onChange={(e) => setNewTopicName((n) => ({ ...n, [unit.id]: e.target.value }))}
                          />
                          <Button
                            size="sm"
                            onClick={() => {
                              if (!newTopicName[unit.id]?.trim()) return
                              addTopic(subject.id, unit.id, newTopicName[unit.id].trim())
                              setNewTopicName((n) => ({ ...n, [unit.id]: '' }))
                              toast.success('Topic added')
                            }}
                          >
                            <Plus size={14} /> Add topic
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
