"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  adminApi,
  academicApi,
  AdminSubject,
  Board,
  Class,
} from "@/lib/api"
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  ChevronDown,
  Layers,
  FileText,
  X,
} from "lucide-react"

export default function SubjectsPage() {
  const [boards, setBoards] = useState<Board[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [subjects, setSubjects] = useState<AdminSubject[]>([])
  const [selectedBoard, setSelectedBoard] = useState<string>("")
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Add/Edit modal
  const [showForm, setShowForm] = useState(false)
  const [editingSubject, setEditingSubject] = useState<AdminSubject | null>(null)
  const [formName, setFormName] = useState("")
  const [saving, setSaving] = useState(false)

  // Load boards on mount
  useEffect(() => {
    const load = async () => {
      const res = await academicApi.getBoards()
      if (res.data) {
        setBoards(res.data)
        if (res.data.length > 0) setSelectedBoard(res.data[0].id)
      }
      setLoading(false)
    }
    load()
  }, [])

  // Load classes when board changes
  useEffect(() => {
    if (!selectedBoard) return
    const load = async () => {
      const res = await academicApi.getClassesByBoard(selectedBoard)
      if (res.data) {
        // Filter to Class 5-12 only
        const filtered = res.data.filter((c) => {
          const num = parseInt(c.name.replace(/\D/g, ""), 10)
          return num >= 5
        })
        setClasses(filtered)
        if (filtered.length > 0) setSelectedClass(filtered[0].id)
      }
    }
    load()
  }, [selectedBoard])

  // Load subjects when class changes
  useEffect(() => {
    if (!selectedClass) return
    const load = async () => {
      setLoading(true)
      const res = await adminApi.getSubjectsByClass(selectedClass)
      if (res.data) setSubjects(res.data)
      else setError(res.error || "Failed to load subjects")
      setLoading(false)
    }
    load()
  }, [selectedClass])

  const handleAdd = () => {
    setEditingSubject(null)
    setFormName("")
    setShowForm(true)
  }

  const handleEdit = (subject: AdminSubject) => {
    setEditingSubject(subject)
    setFormName(subject.name)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!formName.trim()) return
    setSaving(true)
    if (editingSubject) {
      await adminApi.updateSubject(editingSubject.id, { name: formName })
    } else {
      await adminApi.createSubject({ name: formName, classId: selectedClass })
    }
    setSaving(false)
    setShowForm(false)
    // Reload
    const res = await adminApi.getSubjectsByClass(selectedClass)
    if (res.data) setSubjects(res.data)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this subject and all its chapters/topics?")) return
    await adminApi.deleteSubject(id)
    setSubjects((prev) => prev.filter((s) => s.id !== id))
  }

  const selectedClassName = classes.find((c) => c.id === selectedClass)?.name || ""

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Subjects</h1>
          <p className="text-foreground/60 mt-1">Manage subjects and curriculum</p>
        </div>
        <Button onClick={handleAdd} className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add Subject
        </Button>
      </div>

      {/* Board & Class selectors */}
      <div className="flex gap-3">
        <div className="relative">
          <select
            value={selectedBoard}
            onChange={(e) => setSelectedBoard(e.target.value)}
            className="appearance-none bg-card border border-border rounded-lg px-4 py-2 pr-8 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {boards.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-foreground/40 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="flex gap-1 flex-wrap">
          {classes.map((cls) => (
            <button
              key={cls.id}
              onClick={() => setSelectedClass(cls.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                selectedClass === cls.id
                  ? "bg-primary text-white"
                  : "bg-card text-foreground/60 hover:bg-card/80 border border-border"
              }`}
            >
              {cls.name}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <>
          {/* Subjects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((subject) => (
              <Card key={subject.id} className="bg-card border-border hover:border-primary/50 transition-colors group">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{subject.name}</CardTitle>
                        <span className="text-xs text-foreground/40">{selectedClassName}</span>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(subject)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(subject.id)} className="text-destructive hover:text-destructive">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex gap-3">
                    <div className="flex items-center gap-1.5 text-sm text-foreground/60">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{subject._count.chapters} chapters</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-foreground/60">
                      <FileText className="w-3.5 h-3.5" />
                      <span>{subject._count.topics} topics</span>
                    </div>
                  </div>
                  <div className="mt-3">
                    <a
                      href={`/admin/curriculum?subjectId=${subject.id}&subjectName=${encodeURIComponent(subject.name)}&className=${encodeURIComponent(selectedClassName)}`}
                      className="text-xs text-primary hover:underline"
                    >
                      Manage Chapters & Topics →
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {subjects.length === 0 && !loading && (
            <div className="text-center py-12 text-foreground/40">
              No subjects found for this class. Click "Add Subject" to create one.
            </div>
          )}
        </>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center" onClick={() => setShowForm(false)}>
          <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{editingSubject ? "Edit Subject" : "Add Subject"}</h3>
              <button onClick={() => setShowForm(false)} className="text-foreground/40 hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Subject name (e.g. Mathematics)"
              className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
            />
            <div className="flex gap-2 mt-4 justify-end">
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving || !formName.trim()}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {editingSubject ? "Update" : "Create"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
