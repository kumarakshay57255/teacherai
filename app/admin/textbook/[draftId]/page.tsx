"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  textbookApi,
  TextbookDraftFull,
  ExtractedChapter,
  ExtractedTopic,
  ExtractedMcq,
} from "@/lib/api"
import {
  ArrowLeft,
  Save,
  Send,
  Loader2,
  ChevronDown,
  ChevronRight,
  BookOpen,
  HelpCircle,
  FileText,
  Trash2,
  Plus,
  CheckCircle,
} from "lucide-react"

export default function DraftReviewPage() {
  const params = useParams()
  const router = useRouter()
  const draftId = params.draftId as string

  const [draft, setDraft] = useState<TextbookDraftFull | null>(null)
  const [chapters, setChapters] = useState<ExtractedChapter[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")

  // Track which chapters/topics are expanded
  const [expandedChapters, setExpandedChapters] = useState<Set<number>>(new Set([0]))
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadDraft()
  }, [draftId])

  const loadDraft = async () => {
    setLoading(true)
    const r = await textbookApi.getDraft(draftId)
    if (r.data) {
      setDraft(r.data)
      setChapters(r.data.extractedData?.chapters || [])
    } else {
      setError(r.error || "Failed to load draft")
    }
    setLoading(false)
  }

  const toggleChapter = (idx: number) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev)
      next.has(idx) ? next.delete(idx) : next.add(idx)
      return next
    })
  }

  const toggleTopic = (key: string) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  // Edit handlers
  const updateChapter = (cIdx: number, field: keyof ExtractedChapter, value: string) => {
    setChapters((prev) => {
      const next = [...prev]
      next[cIdx] = { ...next[cIdx], [field]: value }
      return next
    })
    setSaved(false)
  }

  const updateTopic = (cIdx: number, tIdx: number, field: keyof ExtractedTopic, value: string) => {
    setChapters((prev) => {
      const next = [...prev]
      const topics = [...next[cIdx].topics]
      topics[tIdx] = { ...topics[tIdx], [field]: value }
      next[cIdx] = { ...next[cIdx], topics }
      return next
    })
    setSaved(false)
  }

  const updateMcq = (cIdx: number, tIdx: number, mIdx: number, field: keyof ExtractedMcq, value: string) => {
    setChapters((prev) => {
      const next = [...prev]
      const topics = [...next[cIdx].topics]
      const mcqs = [...topics[tIdx].mcqs]
      mcqs[mIdx] = { ...mcqs[mIdx], [field]: value }
      topics[tIdx] = { ...topics[tIdx], mcqs }
      next[cIdx] = { ...next[cIdx], topics }
      return next
    })
    setSaved(false)
  }

  const deleteMcq = (cIdx: number, tIdx: number, mIdx: number) => {
    setChapters((prev) => {
      const next = [...prev]
      const topics = [...next[cIdx].topics]
      const mcqs = topics[tIdx].mcqs.filter((_, i) => i !== mIdx)
      topics[tIdx] = { ...topics[tIdx], mcqs }
      next[cIdx] = { ...next[cIdx], topics }
      return next
    })
    setSaved(false)
  }

  const addMcq = (cIdx: number, tIdx: number) => {
    setChapters((prev) => {
      const next = [...prev]
      const topics = [...next[cIdx].topics]
      const mcqs = [
        ...topics[tIdx].mcqs,
        {
          question: "",
          optionA: "",
          optionB: "",
          optionC: "",
          optionD: "",
          correctOption: "A",
          explanation: "",
        },
      ]
      topics[tIdx] = { ...topics[tIdx], mcqs }
      next[cIdx] = { ...next[cIdx], topics }
      return next
    })
    setSaved(false)
  }

  const deleteTopic = (cIdx: number, tIdx: number) => {
    setChapters((prev) => {
      const next = [...prev]
      next[cIdx] = {
        ...next[cIdx],
        topics: next[cIdx].topics.filter((_, i) => i !== tIdx),
      }
      return next
    })
    setSaved(false)
  }

  const deleteChapter = (cIdx: number) => {
    setChapters((prev) => prev.filter((_, i) => i !== cIdx))
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setError("")
    const r = await textbookApi.updateDraft(draftId, { chapters })
    if (r.data) {
      setSaved(true)
    } else {
      setError(r.error || "Failed to save")
    }
    setSaving(false)
  }

  const handlePublish = async () => {
    if (!confirm("Publish this textbook? This will create all chapters, topics, quiz questions, and notes in the database.")) return
    setPublishing(true)
    setError("")

    // Save first
    await textbookApi.updateDraft(draftId, { chapters })

    const r = await textbookApi.publish(draftId)
    if (r.data) {
      alert(`Published! Created ${r.data.totalChapters} chapters, ${r.data.totalTopics} topics, ${r.data.totalMcqs} MCQs.`)
      router.push("/admin/textbook")
    } else {
      setError(r.error || "Publish failed")
    }
    setPublishing(false)
  }

  // Stats
  const totalTopics = chapters.reduce((sum, c) => sum + c.topics.length, 0)
  const totalMcqs = chapters.reduce((sum, c) => sum + c.topics.reduce((s, t) => s + t.mcqs.length, 0), 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!draft) {
    return (
      <div className="text-center py-12 text-foreground/60">
        <p>Draft not found</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/admin/textbook")}>
          Back to Textbooks
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.push("/admin/textbook")}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{draft.fileName}</h1>
            <p className="text-sm text-foreground/60">
              {draft.subject.name} | {chapters.length} chapters | {totalTopics} topics | {totalMcqs} MCQs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {saved && (
            <span className="flex items-center gap-1 text-green-400 text-sm">
              <CheckCircle className="w-4 h-4" /> Saved
            </span>
          )}
          <Button variant="outline" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Save className="w-4 h-4 mr-1" />}
            Save Draft
          </Button>
          <Button onClick={handlePublish} disabled={publishing}>
            {publishing ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Send className="w-4 h-4 mr-1" />}
            Publish to DB
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}

      {/* Chapters Accordion */}
      <div className="space-y-3">
        {chapters.map((chapter, cIdx) => (
          <Card key={cIdx} className="bg-card border-border overflow-hidden">
            {/* Chapter Header */}
            <div
              className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-accent/30 transition-colors"
              onClick={() => toggleChapter(cIdx)}
            >
              <div className="flex items-center gap-3">
                {expandedChapters.has(cIdx) ? (
                  <ChevronDown className="w-5 h-5 text-foreground/60" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-foreground/60" />
                )}
                <BookOpen className="w-5 h-5 text-primary" />
                <span className="font-semibold">
                  Chapter {cIdx + 1}: {chapter.name}
                </span>
                <span className="text-xs text-foreground/50">
                  ({chapter.topics.length} topics, {chapter.topics.reduce((s, t) => s + t.mcqs.length, 0)} MCQs)
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={(e) => { e.stopPropagation(); deleteChapter(cIdx) }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Chapter Content */}
            {expandedChapters.has(cIdx) && (
              <CardContent className="pt-0 pb-4 space-y-4">
                {/* Chapter Name Edit */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-foreground/60 mb-1 block">Chapter Name</label>
                    <input
                      type="text"
                      value={chapter.name}
                      onChange={(e) => updateChapter(cIdx, "name", e.target.value)}
                      className="w-full px-3 py-1.5 bg-input border border-border rounded-md text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-foreground/60 mb-1 block">Description</label>
                    <input
                      type="text"
                      value={chapter.description || ""}
                      onChange={(e) => updateChapter(cIdx, "description", e.target.value)}
                      className="w-full px-3 py-1.5 bg-input border border-border rounded-md text-sm"
                    />
                  </div>
                </div>

                {/* Topics */}
                {chapter.topics.map((topic, tIdx) => {
                  const topicKey = `${cIdx}-${tIdx}`
                  const isExpanded = expandedTopics.has(topicKey)

                  return (
                    <div key={tIdx} className="border border-border rounded-lg overflow-hidden ml-4">
                      {/* Topic Header */}
                      <div
                        className="flex items-center justify-between px-3 py-2 bg-accent/20 cursor-pointer"
                        onClick={() => toggleTopic(topicKey)}
                      >
                        <div className="flex items-center gap-2">
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-foreground/60" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-foreground/60" />
                          )}
                          <FileText className="w-4 h-4 text-blue-400" />
                          <span className="text-sm font-medium">{topic.name}</span>
                          <span className="text-xs text-foreground/40">
                            ({topic.mcqs.length} MCQs)
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive h-6"
                          onClick={(e) => { e.stopPropagation(); deleteTopic(cIdx, tIdx) }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      {/* Topic Content */}
                      {isExpanded && (
                        <div className="p-3 space-y-3">
                          {/* Topic Name */}
                          <div>
                            <label className="text-xs font-medium text-foreground/60 mb-1 block">Topic Name</label>
                            <input
                              type="text"
                              value={topic.name}
                              onChange={(e) => updateTopic(cIdx, tIdx, "name", e.target.value)}
                              className="w-full px-3 py-1.5 bg-input border border-border rounded-md text-sm"
                            />
                          </div>

                          {/* Notes */}
                          <div>
                            <label className="text-xs font-medium text-foreground/60 mb-1 block">
                              Notes (will be shown to students)
                            </label>
                            <textarea
                              value={topic.notes}
                              onChange={(e) => updateTopic(cIdx, tIdx, "notes", e.target.value)}
                              rows={4}
                              className="w-full px-3 py-1.5 bg-input border border-border rounded-md text-sm resize-y"
                            />
                          </div>

                          {/* MCQs */}
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <label className="text-xs font-medium text-foreground/60 flex items-center gap-1">
                                <HelpCircle className="w-3.5 h-3.5" />
                                MCQ Questions ({topic.mcqs.length})
                              </label>
                              <Button variant="outline" size="sm" className="h-6 text-xs" onClick={() => addMcq(cIdx, tIdx)}>
                                <Plus className="w-3 h-3 mr-1" /> Add MCQ
                              </Button>
                            </div>

                            <div className="space-y-3">
                              {topic.mcqs.map((mcq, mIdx) => (
                                <div key={mIdx} className="border border-border/50 rounded-md p-3 bg-background/30">
                                  <div className="flex items-start justify-between mb-2">
                                    <span className="text-xs font-medium text-foreground/50">Q{mIdx + 1}</span>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-destructive hover:text-destructive h-5 w-5 p-0"
                                      onClick={() => deleteMcq(cIdx, tIdx, mIdx)}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  </div>

                                  <input
                                    type="text"
                                    value={mcq.question}
                                    onChange={(e) => updateMcq(cIdx, tIdx, mIdx, "question", e.target.value)}
                                    placeholder="Question..."
                                    className="w-full px-2 py-1 bg-input border border-border rounded text-sm mb-2"
                                  />

                                  <div className="grid grid-cols-2 gap-2 mb-2">
                                    {(["A", "B", "C", "D"] as const).map((opt) => (
                                      <div key={opt} className="flex items-center gap-1">
                                        <span
                                          className={`text-xs font-bold w-5 h-5 rounded flex items-center justify-center ${
                                            mcq.correctOption === opt
                                              ? "bg-green-500/20 text-green-400"
                                              : "bg-accent/30 text-foreground/50"
                                          }`}
                                        >
                                          {opt}
                                        </span>
                                        <input
                                          type="text"
                                          value={mcq[`option${opt}` as keyof ExtractedMcq] as string}
                                          onChange={(e) => updateMcq(cIdx, tIdx, mIdx, `option${opt}` as keyof ExtractedMcq, e.target.value)}
                                          className="flex-1 px-2 py-1 bg-input border border-border rounded text-xs"
                                        />
                                      </div>
                                    ))}
                                  </div>

                                  <div className="flex gap-2">
                                    <div className="w-24">
                                      <label className="text-[10px] text-foreground/40">Correct</label>
                                      <select
                                        value={mcq.correctOption}
                                        onChange={(e) => updateMcq(cIdx, tIdx, mIdx, "correctOption", e.target.value)}
                                        className="w-full px-2 py-1 bg-input border border-border rounded text-xs"
                                      >
                                        {["A", "B", "C", "D"].map((o) => (
                                          <option key={o} value={o}>{o}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div className="flex-1">
                                      <label className="text-[10px] text-foreground/40">Explanation</label>
                                      <input
                                        type="text"
                                        value={mcq.explanation || ""}
                                        onChange={(e) => updateMcq(cIdx, tIdx, mIdx, "explanation", e.target.value)}
                                        className="w-full px-2 py-1 bg-input border border-border rounded text-xs"
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Bottom Action Bar */}
      <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm border-t border-border p-4 flex items-center justify-between -mx-6 px-6">
        <p className="text-sm text-foreground/60">
          {chapters.length} chapters | {totalTopics} topics | {totalMcqs} MCQs
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Save className="w-4 h-4 mr-1" />}
            Save
          </Button>
          <Button onClick={handlePublish} disabled={publishing}>
            {publishing ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Send className="w-4 h-4 mr-1" />}
            Publish
          </Button>
        </div>
      </div>
    </div>
  )
}
