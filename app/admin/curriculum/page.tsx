"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  adminApi,
  AdminChapter,
  AdminTopic,
  AdminQuizQuestion,
} from "@/lib/api"
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  ChevronRight,
  ChevronDown,
  Sparkles,
  FileText,
  HelpCircle,
  X,
  ArrowLeft,
  GripVertical,
} from "lucide-react"

export default function CurriculumPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>}>
      <CurriculumContent />
    </Suspense>
  )
}

function CurriculumContent() {
  const searchParams = useSearchParams()
  const subjectId = searchParams.get("subjectId") || ""
  const subjectName = searchParams.get("subjectName") || "Subject"
  const className = searchParams.get("className") || ""

  const [chapters, setChapters] = useState<AdminChapter[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null)

  // Chapter form
  const [showChapterForm, setShowChapterForm] = useState(false)
  const [editingChapter, setEditingChapter] = useState<AdminChapter | null>(null)
  const [chapterName, setChapterName] = useState("")
  const [chapterDesc, setChapterDesc] = useState("")
  const [chapterVariant, setChapterVariant] = useState("all")

  // Topic form
  const [showTopicForm, setShowTopicForm] = useState(false)
  const [topicChapterId, setTopicChapterId] = useState("")
  const [editingTopic, setEditingTopic] = useState<AdminTopic | null>(null)
  const [topicName, setTopicName] = useState("")
  const [topicVariant, setTopicVariant] = useState("all")

  // Quiz panel
  const [quizTopicId, setQuizTopicId] = useState<string | null>(null)
  const [quizTopicName, setQuizTopicName] = useState("")
  const [quizQuestions, setQuizQuestions] = useState<AdminQuizQuestion[]>([])
  const [quizLoading, setQuizLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  // Notes panel
  const [notesTopicId, setNotesTopicId] = useState<string | null>(null)
  const [notesTopicName, setNotesTopicName] = useState("")
  const [notesContent, setNotesContent] = useState("")
  const [notesLoading, setNotesLoading] = useState(false)
  const [notesSaving, setNotesSaving] = useState(false)
  const [notesGenerating, setNotesGenerating] = useState(false)

  const [saving, setSaving] = useState(false)

  const loadChapters = async () => {
    if (!subjectId) return
    setLoading(true)
    const res = await adminApi.getChaptersBySubject(subjectId)
    if (res.data) setChapters(res.data)
    setLoading(false)
  }

  useEffect(() => { loadChapters() }, [subjectId])

  // Chapter CRUD
  const handleAddChapter = () => {
    setEditingChapter(null)
    setChapterName("")
    setChapterDesc("")
    setChapterVariant("all")
    setShowChapterForm(true)
  }

  const handleEditChapter = (ch: AdminChapter) => {
    setEditingChapter(ch)
    setChapterName(ch.name)
    setChapterDesc(ch.description || "")
    setChapterVariant(ch.boardVariant)
    setShowChapterForm(true)
  }

  const handleSaveChapter = async () => {
    if (!chapterName.trim()) return
    setSaving(true)
    if (editingChapter) {
      await adminApi.updateChapter(editingChapter.id, { name: chapterName, description: chapterDesc, boardVariant: chapterVariant })
    } else {
      await adminApi.createChapter({ name: chapterName, subjectId, order: chapters.length + 1, description: chapterDesc, boardVariant: chapterVariant })
    }
    setSaving(false)
    setShowChapterForm(false)
    loadChapters()
  }

  const handleDeleteChapter = async (id: string) => {
    if (!confirm("Delete this chapter and all its topics?")) return
    await adminApi.deleteChapter(id)
    loadChapters()
  }

  // Topic CRUD
  const handleAddTopic = (chapterId: string) => {
    setEditingTopic(null)
    setTopicChapterId(chapterId)
    setTopicName("")
    setTopicVariant("all")
    setShowTopicForm(true)
  }

  const handleEditTopic = (topic: AdminTopic) => {
    setEditingTopic(topic)
    setTopicChapterId(topic.chapterId || "")
    setTopicName(topic.name)
    setTopicVariant(topic.boardVariant)
    setShowTopicForm(true)
  }

  const handleSaveTopic = async () => {
    if (!topicName.trim()) return
    setSaving(true)
    const chapter = chapters.find((c) => c.id === topicChapterId)
    const order = chapter ? chapter.topics.length + 1 : 1
    if (editingTopic) {
      await adminApi.updateTopic(editingTopic.id, { name: topicName, chapterId: topicChapterId, boardVariant: topicVariant })
    } else {
      await adminApi.createTopic({ name: topicName, subjectId, chapterId: topicChapterId, order, boardVariant: topicVariant })
    }
    setSaving(false)
    setShowTopicForm(false)
    loadChapters()
  }

  const handleDeleteTopic = async (id: string) => {
    if (!confirm("Delete this topic?")) return
    await adminApi.deleteTopic(id)
    loadChapters()
  }

  // Quiz
  const openQuiz = async (topicId: string, name: string) => {
    setQuizTopicId(topicId)
    setQuizTopicName(name)
    setQuizLoading(true)
    const res = await adminApi.getQuizByTopic(topicId)
    setQuizQuestions(res.data || [])
    setQuizLoading(false)
  }

  const handleGenerateQuiz = async () => {
    if (!quizTopicId) return
    setGenerating(true)
    const res = await adminApi.generateQuiz(quizTopicId)
    if (res.data) {
      setQuizQuestions((prev) => [...prev, ...res.data!.questions])
    }
    setGenerating(false)
  }

  const handleDeleteQuiz = async (id: string) => {
    await adminApi.deleteQuizQuestion(id)
    setQuizQuestions((prev) => prev.filter((q) => q.id !== id))
  }

  // Notes
  const openNotes = async (topicId: string, name: string) => {
    setNotesTopicId(topicId)
    setNotesTopicName(name)
    setNotesLoading(true)
    const res = await adminApi.getTopicNotes(topicId)
    setNotesContent(res.data?.content || "")
    setNotesLoading(false)
  }

  const handleSaveNotes = async () => {
    if (!notesTopicId) return
    setNotesSaving(true)
    await adminApi.saveTopicNotes(notesTopicId, notesContent)
    setNotesSaving(false)
  }

  const handleGenerateNotes = async () => {
    if (!notesTopicId) return
    setNotesGenerating(true)
    const res = await adminApi.generateNotes(notesTopicId)
    if (res.data) setNotesContent(res.data.content)
    setNotesGenerating(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <a href="/admin/subjects" className="p-2 rounded-lg hover:bg-card transition-colors">
          <ArrowLeft className="w-5 h-5 text-foreground/60" />
        </a>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground">{subjectName}</h1>
          <p className="text-foreground/50 text-sm">{className} — Chapters, Topics, Quiz & Notes</p>
        </div>
        <Button onClick={handleAddChapter} className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add Chapter
        </Button>
      </div>

      {/* Chapters tree */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : chapters.length === 0 ? (
        <div className="text-center py-16 text-foreground/40">
          <p className="text-lg mb-2">No chapters yet</p>
          <p className="text-sm">Add chapters manually or upload a textbook PDF to auto-extract them.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {chapters.map((ch, ci) => {
            const isExpanded = expandedChapter === ch.id
            return (
              <div key={ch.id} className="bg-card border border-border rounded-xl overflow-hidden">
                {/* Chapter header */}
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpandedChapter(isExpanded ? null : ch.id)}
                >
                  <GripVertical className="w-4 h-4 text-foreground/20" />
                  <span className="text-xs font-bold text-primary/60 w-8">Ch {ci + 1}</span>
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-foreground/40" /> : <ChevronRight className="w-4 h-4 text-foreground/40" />}
                  <span className="font-semibold text-foreground flex-1">{ch.name}</span>
                  {ch.boardVariant !== "all" && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-medium uppercase">{ch.boardVariant}</span>
                  )}
                  <span className="text-xs text-foreground/40">{ch.topics.length} topics</span>
                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => handleEditChapter(ch)} className="p-1.5 rounded-md hover:bg-white/5">
                      <Pencil className="w-3.5 h-3.5 text-foreground/40" />
                    </button>
                    <button onClick={() => handleDeleteChapter(ch.id)} className="p-1.5 rounded-md hover:bg-destructive/10">
                      <Trash2 className="w-3.5 h-3.5 text-destructive/60" />
                    </button>
                  </div>
                </div>

                {/* Topics list */}
                {isExpanded && (
                  <div className="border-t border-border">
                    {ch.topics.map((topic, ti) => (
                      <div
                        key={topic.id}
                        className="flex items-center gap-3 px-4 py-2.5 pl-16 hover:bg-white/[0.02] border-b border-border/50 last:border-0 group"
                      >
                        <span className="text-xs text-foreground/30 w-6">{ti + 1}.</span>
                        <span className="text-sm text-foreground flex-1">{topic.name}</span>
                        {topic.boardVariant !== "all" && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary/80 uppercase">{topic.boardVariant}</span>
                        )}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openQuiz(topic.id, topic.name)}
                            className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-foreground/50 hover:bg-white/5"
                            title="Quiz"
                          >
                            <HelpCircle className="w-3 h-3" />
                            <span>{topic._count.quizQuestions}</span>
                          </button>
                          <button
                            onClick={() => openNotes(topic.id, topic.name)}
                            className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-foreground/50 hover:bg-white/5"
                            title="Notes"
                          >
                            <FileText className="w-3 h-3" />
                            <span>{topic.topicNotes ? "✓" : "—"}</span>
                          </button>
                          <button onClick={() => handleEditTopic(topic)} className="p-1 rounded-md hover:bg-white/5">
                            <Pencil className="w-3 h-3 text-foreground/40" />
                          </button>
                          <button onClick={() => handleDeleteTopic(topic.id)} className="p-1 rounded-md hover:bg-destructive/10">
                            <Trash2 className="w-3 h-3 text-destructive/60" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {/* Add topic button */}
                    <button
                      onClick={() => handleAddTopic(ch.id)}
                      className="flex items-center gap-2 px-4 py-2.5 pl-16 w-full text-left text-xs text-primary/60 hover:text-primary hover:bg-primary/5 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Topic
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Chapter Add/Edit Modal */}
      {showChapterForm && (
        <Modal title={editingChapter ? "Edit Chapter" : "Add Chapter"} onClose={() => setShowChapterForm(false)}>
          <input type="text" value={chapterName} onChange={(e) => setChapterName(e.target.value)} placeholder="Chapter name" className="input-field" autoFocus />
          <input type="text" value={chapterDesc} onChange={(e) => setChapterDesc(e.target.value)} placeholder="Description (optional)" className="input-field mt-2" />
          <select value={chapterVariant} onChange={(e) => setChapterVariant(e.target.value)} className="input-field mt-2">
            <option value="all">All Boards</option>
            <option value="cbse">CBSE Only</option>
            <option value="icse">ICSE Only</option>
            <option value="state">State Board Only</option>
          </select>
          <div className="flex gap-2 mt-4 justify-end">
            <Button variant="ghost" onClick={() => setShowChapterForm(false)}>Cancel</Button>
            <Button onClick={handleSaveChapter} disabled={saving || !chapterName.trim()}>
              {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {editingChapter ? "Update" : "Create"}
            </Button>
          </div>
        </Modal>
      )}

      {/* Topic Add/Edit Modal */}
      {showTopicForm && (
        <Modal title={editingTopic ? "Edit Topic" : "Add Topic"} onClose={() => setShowTopicForm(false)}>
          <input type="text" value={topicName} onChange={(e) => setTopicName(e.target.value)} placeholder="Topic name" className="input-field" autoFocus />
          <select value={topicVariant} onChange={(e) => setTopicVariant(e.target.value)} className="input-field mt-2">
            <option value="all">All Boards</option>
            <option value="cbse">CBSE Only</option>
            <option value="icse">ICSE Only</option>
            <option value="state">State Board Only</option>
          </select>
          <div className="flex gap-2 mt-4 justify-end">
            <Button variant="ghost" onClick={() => setShowTopicForm(false)}>Cancel</Button>
            <Button onClick={handleSaveTopic} disabled={saving || !topicName.trim()}>
              {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {editingTopic ? "Update" : "Create"}
            </Button>
          </div>
        </Modal>
      )}

      {/* Quiz Panel */}
      {quizTopicId && (
        <SlidePanel title={`Quiz — ${quizTopicName}`} onClose={() => setQuizTopicId(null)}>
          <div className="flex items-center gap-2 mb-4">
            <Button onClick={handleGenerateQuiz} disabled={generating} className="bg-gradient-to-r from-primary to-purple-600 text-sm">
              {generating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
              {generating ? "Generating..." : "AI Generate 10 MCQs"}
            </Button>
            <span className="text-xs text-foreground/40">{quizQuestions.length} questions</span>
          </div>

          {quizLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>
          ) : quizQuestions.length === 0 ? (
            <p className="text-foreground/40 text-sm text-center py-8">No quiz questions yet. Click "AI Generate" to create them.</p>
          ) : (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {quizQuestions.map((q, i) => (
                <div key={q.id} className="bg-background/50 border border-border rounded-lg p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{i + 1}. {q.question}</p>
                    <button onClick={() => handleDeleteQuiz(q.id)} className="shrink-0 p-1 hover:bg-destructive/10 rounded">
                      <Trash2 className="w-3 h-3 text-destructive/60" />
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {["A", "B", "C", "D"].map((key) => (
                      <div
                        key={key}
                        className={`text-xs px-2 py-1.5 rounded-md ${
                          q.correctOption === key
                            ? "bg-green-500/15 text-green-400 border border-green-500/30"
                            : "bg-white/5 text-foreground/60"
                        }`}
                      >
                        <span className="font-bold mr-1">{key}.</span>
                        {q[`option${key}` as keyof AdminQuizQuestion]}
                      </div>
                    ))}
                  </div>
                  {q.explanation && (
                    <p className="mt-2 text-xs text-foreground/40 italic">{q.explanation}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </SlidePanel>
      )}

      {/* Notes Panel */}
      {notesTopicId && (
        <SlidePanel title={`Notes — ${notesTopicName}`} onClose={() => setNotesTopicId(null)}>
          <div className="flex items-center gap-2 mb-4">
            <Button onClick={handleGenerateNotes} disabled={notesGenerating} className="bg-gradient-to-r from-primary to-purple-600 text-sm">
              {notesGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
              {notesGenerating ? "Generating..." : "AI Generate Notes"}
            </Button>
            <Button onClick={handleSaveNotes} disabled={notesSaving} variant="outline" className="text-sm">
              {notesSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save Notes
            </Button>
          </div>

          {notesLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>
          ) : (
            <textarea
              value={notesContent}
              onChange={(e) => setNotesContent(e.target.value)}
              placeholder="Write or generate notes for this topic..."
              className="w-full h-[50vh] bg-background/50 border border-border rounded-lg p-4 text-sm text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary font-mono"
            />
          )}
        </SlidePanel>
      )}

      <style jsx>{`
        .input-field {
          width: 100%;
          background: var(--background);
          border: 1px solid var(--border);
          border-radius: 0.5rem;
          padding: 0.625rem 1rem;
          font-size: 0.875rem;
          color: var(--foreground);
          outline: none;
        }
        .input-field:focus {
          box-shadow: 0 0 0 2px var(--primary);
        }
      `}</style>
    </div>
  )
}

// Reusable Modal
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="text-foreground/40 hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

// Slide-in panel from right
function SlidePanel({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex justify-end" onClick={onClose}>
      <div className="bg-card border-l border-border w-full max-w-xl h-full overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="text-foreground/40 hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
