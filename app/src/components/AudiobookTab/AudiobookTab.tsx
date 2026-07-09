import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Plus,
  Trash2,
  Edit,
  User,
  FileText,
  Play,
  ChevronRight,
  Mic,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { apiClient } from '@/lib/api/client';
import { BOTTOM_SAFE_AREA_PADDING } from '@/lib/constants/ui';
import { cn } from '@/lib/utils/cn';
import { usePlayerStore } from '@/stores/playerStore';
import type {
  AudiobookProject,
  AudiobookProjectCreate,
  AudiobookProjectSummary,
  AudiobookChapter,
  AudiobookChapterCreate,
  AudiobookCharacter,
  AudiobookCharacterCreate,
} from '@/lib/api/types';

/* ─── Main Component ─────────────────────────────────────────────────── */

export function AudiobookTab() {
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<AudiobookProject | null>(null);
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const isPlayerVisible = !!audioUrl;

  const { data: listData, isLoading } = useQuery({
    queryKey: ['audiobook-projects'],
    queryFn: () => apiClient.listAudiobookProjects(),
  });

  /* Fetch full project details when one is selected */
  const { data: projectData } = useQuery({
    queryKey: ['audiobook-projects', selectedProjectId],
    queryFn: () =>
      selectedProjectId ? apiClient.getAudiobookProject(selectedProjectId) : null,
    enabled: !!selectedProjectId,
  });

  const { data: profiles } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => apiClient.listProfiles(),
  });

  /* ── Mutations ─────────────────────────────────────────────────── */

  const createProject = useMutation({
    mutationFn: (data: AudiobookProjectCreate) =>
      apiClient.createAudiobookProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audiobook-projects'] });
      setCreateDialogOpen(false);
    },
  });

  const updateProject = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: Partial<AudiobookProjectCreate>;
    }) => apiClient.updateAudiobookProject(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audiobook-projects'] });
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', selectedProjectId],
      });
      setEditDialogOpen(false);
      setEditingProject(null);
    },
  });

  const deleteProject = useMutation({
    mutationFn: (projectId: string) => apiClient.deleteAudiobookProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audiobook-projects'] });
      if (selectedProjectId) {
        setSelectedProjectId(null);
      }
    },
  });

  const addChapter = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: AudiobookChapterCreate;
    }) => apiClient.addAudiobookChapter(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', selectedProjectId],
      });
    },
  });

  const deleteChapter = useMutation({
    mutationFn: ({
      projectId,
      chapterId,
    }: {
      projectId: string;
      chapterId: string;
    }) => apiClient.deleteAudiobookChapter(projectId, chapterId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', selectedProjectId],
      });
    },
  });

  const addCharacter = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: AudiobookCharacterCreate;
    }) => apiClient.addAudiobookCharacter(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', selectedProjectId],
      });
    },
  });

  const deleteCharacter = useMutation({
    mutationFn: ({
      projectId,
      characterId,
    }: {
      projectId: string;
      characterId: string;
    }) => apiClient.deleteAudiobookCharacter(projectId, characterId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', selectedProjectId],
      });
    },
  });

  /* ── Loading State ─────────────────────────────────────────────── */

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading audiobook projects…</div>
      </div>
    );
  }

  const projects: AudiobookProjectSummary[] = listData?.projects ?? [];
  const selectedProject = projectData?.project ?? null;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <h2 className="text-2xl font-bold">Audiobook Studio</h2>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Project
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full min-h-0">
        {/* Left — Project List */}
        <div
          className={cn(
            'flex flex-col min-h-0 overflow-y-auto',
            isPlayerVisible && BOTTOM_SAFE_AREA_PADDING,
          )}
        >
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-muted rounded-md">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No audiobook projects yet.</p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Project
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map((proj) => {
                const isSelected = selectedProjectId === proj.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    className={cn(
                      'group glass-card border rounded-lg p-4 transition-colors cursor-pointer text-left w-full',
                      isSelected && 'ring-2 ring-primary bg-primary/5 border-primary',
                    )}
                    onClick={() =>
                      setSelectedProjectId(isSelected ? null : proj.id)
                    }
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <h3 className="font-semibold text-base truncate">
                            {proj.title}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-3 ml-10 text-xs text-muted-foreground">
                          {proj.author && <span>{proj.author}</span>}
                          <span>{proj.chapter_count} chapters</span>
                          <span>{proj.character_count} characters</span>
                          {proj.narrator_style && <span>Style: {proj.narrator_style}</span>}
                        </div>
                      </div>

                      <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            /* Load full project & open edit dialog */
                            apiClient
                              .getAudiobookProject(proj.id)
                              .then((res) => {
                                setEditingProject(res.project);
                                setEditDialogOpen(true);
                              });
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (confirm('Delete this audiobook project?')) {
                              deleteProject.mutate(proj.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right — Project Detail */}
        <div
          className={cn(
            'flex flex-col min-h-0 overflow-y-auto',
            isPlayerVisible && BOTTOM_SAFE_AREA_PADDING,
          )}
        >
          {selectedProject ? (
            <ProjectDetail
              project={selectedProject}
              profiles={profiles ?? []}
              onAddChapter={(data) =>
                addChapter.mutate({ projectId: selectedProject.id, data })
              }
              onDeleteChapter={(chapterId) =>
                deleteChapter.mutate({
                  projectId: selectedProject.id,
                  chapterId,
                })
              }
              onAddCharacter={(data) =>
                addCharacter.mutate({ projectId: selectedProject.id, data })
              }
              onDeleteCharacter={(characterId) =>
                deleteCharacter.mutate({
                  projectId: selectedProject.id,
                  characterId,
                })
              }
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-muted rounded-md h-full">
              <ChevronRight className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Select a project to view details</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Dialog */}
      <ProjectFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={(data) => createProject.mutate(data)}
        profiles={profiles ?? []}
      />

      {/* Edit Dialog */}
      {editingProject && (
        <ProjectFormDialog
          open={editDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setEditDialogOpen(false);
              setEditingProject(null);
            }
          }}
          onSubmit={(data) =>
            updateProject.mutate({
              projectId: editingProject.id,
              data,
            })
          }
          initialData={{
            title: editingProject.title,
            author: editingProject.author,
            source_text: editingProject.source_text,
            voice_profile_id: editingProject.voice_profile_id,
            narrator_style: editingProject.narrator_style,
            bgm_preset: editingProject.bgm_preset,
          }}
          profiles={profiles ?? []}
        />
      )}
    </div>
  );
}

/* ─── Project Detail Panel ──────────────────────────────────────────── */

interface ProjectDetailProps {
  project: AudiobookProject;
  profiles: Array<{ id: string; name: string }>;
  onAddChapter: (data: AudiobookChapterCreate) => void;
  onDeleteChapter: (chapterId: string) => void;
  onAddCharacter: (data: AudiobookCharacterCreate) => void;
  onDeleteCharacter: (characterId: string) => void;
}

function ProjectDetail({
  project,
  profiles,
  onAddChapter,
  onDeleteChapter,
  onAddCharacter,
  onDeleteCharacter,
}: ProjectDetailProps) {
  const [addChapterOpen, setAddChapterOpen] = useState(false);
  const [addCharacterOpen, setAddCharacterOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Meta */}
      <div>
        <h3 className="text-lg font-semibold">{project.title}</h3>
        {project.author && (
          <p className="text-sm text-muted-foreground">by {project.author}</p>
        )}
        <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
          <span>{project.chapters.length} chapters</span>
          <span>{project.characters.length} characters</span>
          {project.narrator_style && <span>Style: {project.narrator_style}</span>}
          {project.bgm_preset && <span>BGM: {project.bgm_preset}</span>}
          {project.voice_profile_id && (
            <span>
              Narrator:{' '}
              {profiles.find((p) => p.id === project.voice_profile_id)?.name ??
                project.voice_profile_id}
            </span>
          )}
        </div>
      </div>

      {/* Generate Placeholder */}
      <Button variant="secondary" className="w-full" disabled>
        <Play className="h-4 w-4 mr-2" />
        Generate Audiobook (coming soon)
      </Button>

      {/* Chapters */}
      <SectionHeader
        title="Chapters"
        icon={<FileText className="h-4 w-4" />}
        count={project.chapters.length}
        onAdd={() => setAddChapterOpen(true)}
      />
      {project.chapters.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">No chapters yet.</p>
      ) : (
        <div className="space-y-2">
          {project.chapters.map((ch) => (
            <ChapterCard
              key={ch.id}
              chapter={ch}
              onDelete={() => onDeleteChapter(ch.id)}
            />
          ))}
        </div>
      )}

      {/* Characters */}
      <SectionHeader
        title="Characters"
        icon={<User className="h-4 w-4" />}
        count={project.characters.length}
        onAdd={() => setAddCharacterOpen(true)}
      />
      {project.characters.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">No characters defined.</p>
      ) : (
        <div className="space-y-2">
          {project.characters.map((ch) => (
            <CharacterCard
              key={ch.id}
              character={ch}
              voiceName={
                profiles.find((p) => p.id === ch.voice_profile_id)?.name
              }
              onDelete={() => onDeleteCharacter(ch.id)}
            />
          ))}
        </div>
      )}

      {/* Add Chapter Dialog */}
      <AddChapterDialog
        open={addChapterOpen}
        onOpenChange={setAddChapterOpen}
        onAdd={(data) => {
          onAddChapter(data);
          setAddChapterOpen(false);
        }}
      />

      {/* Add Character Dialog */}
      <AddCharacterDialog
        open={addCharacterOpen}
        onOpenChange={setAddCharacterOpen}
        profiles={profiles}
        onAdd={(data) => {
          onAddCharacter(data);
          setAddCharacterOpen(false);
        }}
      />
    </div>
  );
}

/* ─── Chapter Card ──────────────────────────────────────────────────── */

function ChapterCard({
  chapter,
  onDelete,
}: {
  chapter: AudiobookChapter;
  onDelete: () => void;
}) {
  return (
    <div className="group glass flex items-start justify-between border rounded-lg p-3 hover:bg-muted/30 transition-colors">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="font-medium text-sm truncate">{chapter.title || 'Untitled Chapter'}</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1 line-clamp-2 ml-6">
          {chapter.text || '(empty)'}
        </p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 shrink-0"
        onClick={onDelete}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

/* ─── Character Card ────────────────────────────────────────────────── */

function CharacterCard({
  character,
  voiceName,
  onDelete,
}: {
  character: AudiobookCharacter;
  voiceName?: string;
  onDelete: () => void;
}) {
  return (
    <div className="group glass flex items-start justify-between border rounded-lg p-3 hover:bg-muted/30 transition-colors">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="font-medium text-sm">{character.name}</span>
          {voiceName && (
            <span className="text-xs text-muted-foreground">
              <Mic className="h-3 w-3 inline mr-0.5" />
              {voiceName}
            </span>
          )}
        </div>
        {character.description && (
          <p className="text-xs text-muted-foreground mt-1 ml-6">
            {character.description}
          </p>
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 shrink-0"
        onClick={onDelete}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

/* ─── Section Header ────────────────────────────────────────────────── */

function SectionHeader({
  title,
  icon,
  count,
  onAdd,
}: {
  title: string;
  icon: React.ReactNode;
  count: number;
  onAdd: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {icon}
        <h4 className="font-semibold text-sm">
          {title} <span className="text-muted-foreground font-normal">({count})</span>
        </h4>
      </div>
      <Button variant="ghost" size="sm" onClick={onAdd}>
        <Plus className="h-4 w-4 mr-1" />
        Add
      </Button>
    </div>
  );
}

/* ─── Project Form Dialog ───────────────────────────────────────────── */

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AudiobookProjectCreate) => void;
  initialData?: Partial<AudiobookProjectCreate>;
  profiles: Array<{ id: string; name: string }>;
}

function ProjectFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  profiles,
}: ProjectFormDialogProps) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [author, setAuthor] = useState(initialData?.author ?? '');
  const [sourceText, setSourceText] = useState(initialData?.source_text ?? '');
  const [voiceProfileId, setVoiceProfileId] = useState(
    initialData?.voice_profile_id ?? '',
  );
  const [narratorStyle, setNarratorStyle] = useState(
    initialData?.narrator_style ?? '',
  );
  const [bgmPreset, setBgmPreset] = useState(initialData?.bgm_preset ?? '');

  const isEdit = !!initialData;

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      author: author.trim() || undefined,
      source_text: sourceText || undefined,
      voice_profile_id: voiceProfileId || null,
      narrator_style: narratorStyle || undefined,
      bgm_preset: bgmPreset || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Audiobook Project' : 'New Audiobook Project'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the project settings below.'
              : 'Create a new audiobook project with chapters and character voices.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="ab-title">Title</Label>
            <Input
              id="ab-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., The Great Gatsby"
            />
          </div>
          <div>
            <Label htmlFor="ab-author">Author</Label>
            <Input
              id="ab-author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g., F. Scott Fitzgerald"
            />
          </div>
          <div>
            <Label htmlFor="ab-text">Source Text</Label>
            <Textarea
              id="ab-text"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste the full text here… (chapters will be auto-detected)"
              rows={4}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Narrator Voice</Label>
              <Select
                value={voiceProfileId}
                onValueChange={setVoiceProfileId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select voice…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {profiles.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="ab-style">Narrator Style</Label>
              <Input
                id="ab-style"
                value={narratorStyle}
                onChange={(e) => setNarratorStyle(e.target.value)}
                placeholder="e.g., dramatic, calm"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="ab-bgm">Background Music Preset</Label>
            <Input
              id="ab-bgm"
              value={bgmPreset}
              onChange={(e) => setBgmPreset(e.target.value)}
              placeholder="e.g., classical, ambient"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!title.trim()}>
            {isEdit ? 'Save Changes' : 'Create Project'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Add Chapter Dialog ────────────────────────────────────────────── */

function AddChapterDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (data: AudiobookChapterCreate) => void;
}) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (!title.trim() && !text.trim()) return;
    onAdd({ title: title.trim(), text });
    setTitle('');
    setText('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-strong">
        <DialogHeader>
          <DialogTitle>Add Chapter</DialogTitle>
          <DialogDescription>
            Enter the chapter title and text content.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="ch-title">Chapter Title</Label>
            <Input
              id="ch-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Chapter 1: The Beginning"
            />
          </div>
          <div>
            <Label htmlFor="ch-text">Chapter Text</Label>
            <Textarea
              id="ch-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste chapter content…"
              rows={6}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!title.trim() && !text.trim()}>
            Add Chapter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Add Character Dialog ──────────────────────────────────────────── */

function AddCharacterDialog({
  open,
  onOpenChange,
  profiles,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profiles: Array<{ id: string; name: string }>;
  onAdd: (data: AudiobookCharacterCreate) => void;
}) {
  const [name, setName] = useState('');
  const [voiceProfileId, setVoiceProfileId] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      voice_profile_id: voiceProfileId || null,
      description: description.trim() || undefined,
    });
    setName('');
    setVoiceProfileId('');
    setDescription('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-strong">
        <DialogHeader>
          <DialogTitle>Add Character</DialogTitle>
          <DialogDescription>
            Define a character and optionally assign a voice profile.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="char-name">Character Name</Label>
            <Input
              id="char-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Sherlock Holmes"
            />
          </div>
          <div>
            <Label htmlFor="char-desc">Description (optional)</Label>
            <Input
              id="char-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., A brilliant detective"
            />
          </div>
          <div>
            <Label>Voice Profile</Label>
            <Select value={voiceProfileId} onValueChange={setVoiceProfileId}>
              <SelectTrigger>
                <SelectValue placeholder="Select voice…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {profiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim()}>
            Add Character
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
