import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Clapperboard,
  Plus,
  Trash2,
  Edit,
  Film,
  Clock,
  ChevronRight,
  Mic,
  FileVideo,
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
  DocumentaryProject,
  DocumentaryProjectCreate,
  DocumentaryProjectSummary,
  DocumentaryScene,
  DocumentarySceneCreate,
} from '@/lib/api/types';

/* ─── Main Component ─────────────────────────────────────────────────── */

export function DocumentaryTab() {
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<DocumentaryProject | null>(null);
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const isPlayerVisible = !!audioUrl;

  const { data: listData, isLoading } = useQuery({
    queryKey: ['documentary-projects'],
    queryFn: () => apiClient.listDocumentaryProjects(),
  });

  const { data: projectData } = useQuery({
    queryKey: ['documentary-projects', selectedProjectId],
    queryFn: () =>
      selectedProjectId
        ? apiClient.getDocumentaryProject(selectedProjectId)
        : null,
    enabled: !!selectedProjectId,
  });

  const { data: profiles } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => apiClient.listProfiles(),
  });

  /* ── Mutations ─────────────────────────────────────────────────── */

  const createProject = useMutation({
    mutationFn: (data: DocumentaryProjectCreate) =>
      apiClient.createDocumentaryProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentary-projects'] });
      setCreateDialogOpen(false);
    },
  });

  const updateProject = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: Partial<DocumentaryProjectCreate>;
    }) => apiClient.updateDocumentaryProject(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentary-projects'] });
      queryClient.invalidateQueries({
        queryKey: ['documentary-projects', selectedProjectId],
      });
      setEditDialogOpen(false);
      setEditingProject(null);
    },
  });

  const deleteProject = useMutation({
    mutationFn: (projectId: string) =>
      apiClient.deleteDocumentaryProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentary-projects'] });
      if (selectedProjectId) {
        setSelectedProjectId(null);
      }
    },
  });

  const addScene = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: DocumentarySceneCreate;
    }) => apiClient.addDocumentaryScene(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['documentary-projects', selectedProjectId],
      });
    },
  });

  const deleteScene = useMutation({
    mutationFn: ({
      projectId,
      sceneId,
    }: {
      projectId: string;
      sceneId: string;
    }) => apiClient.deleteDocumentaryScene(projectId, sceneId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['documentary-projects', selectedProjectId],
      });
    },
  });

  /* ── Loading State ─────────────────────────────────────────────── */

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading documentary projects…</div>
      </div>
    );
  }

  const projects: DocumentaryProjectSummary[] = listData?.projects ?? [];
  const selectedProject = projectData?.project ?? null;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <h2 className="text-2xl font-bold">Documentary Studio</h2>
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
              <Clapperboard className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No documentary projects yet.</p>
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
                            <Clapperboard className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <h3 className="font-semibold text-base truncate">
                            {proj.title}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-3 ml-10 text-xs text-muted-foreground">
                          {proj.topic && <span>{proj.topic}</span>}
                          <span>{proj.scene_count} scenes</span>
                          {proj.style && <span>Style: {proj.style}</span>}
                          {proj.bgm_preset && <span>BGM: {proj.bgm_preset}</span>}
                        </div>
                      </div>

                      <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            apiClient
                              .getDocumentaryProject(proj.id)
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
                            if (confirm('Delete this documentary project?')) {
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
              onAddScene={(data) =>
                addScene.mutate({ projectId: selectedProject.id, data })
              }
              onDeleteScene={(sceneId) =>
                deleteScene.mutate({
                  projectId: selectedProject.id,
                  sceneId,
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
            topic: editingProject.topic,
            script: editingProject.script,
            style: editingProject.style,
            voice_profile_id: editingProject.voice_profile_id,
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
  project: DocumentaryProject;
  profiles: Array<{ id: string; name: string }>;
  onAddScene: (data: DocumentarySceneCreate) => void;
  onDeleteScene: (sceneId: string) => void;
}

function ProjectDetail({
  project,
  profiles,
  onAddScene,
  onDeleteScene,
}: ProjectDetailProps) {
  const [addSceneOpen, setAddSceneOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Meta */}
      <div>
        <h3 className="text-lg font-semibold">{project.title}</h3>
        {project.topic && (
          <p className="text-sm text-muted-foreground">{project.topic}</p>
        )}
        <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
          <span>{project.scenes.length} scenes</span>
          {project.style && <span>Style: {project.style}</span>}
          {project.bgm_preset && <span>BGM: {project.bgm_preset}</span>}
          {project.voice_profile_id && (
            <span>
              Voice:{' '}
              {profiles.find((p) => p.id === project.voice_profile_id)?.name ??
                project.voice_profile_id}
            </span>
          )}
        </div>
        {project.reference_track_path && (
          <div className="mt-2 flex items-center gap-2 text-sm">
            <FileVideo className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Reference track loaded</span>
            {project.reference_duration && (
              <span className="text-xs text-muted-foreground">
                ({project.reference_duration.toFixed(1)}s)
              </span>
            )}
          </div>
        )}
      </div>

      {/* Generate Placeholder */}
      <Button variant="secondary" className="w-full" disabled>
        <Film className="h-4 w-4 mr-2" />
        Generate Dubbing (coming soon)
      </Button>

      {/* Scenes */}
      <SectionHeader
        title="Scenes"
        icon={<Film className="h-4 w-4" />}
        count={project.scenes.length}
        onAdd={() => setAddSceneOpen(true)}
      />
      {project.scenes.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">No scenes yet.</p>
      ) : (
        <div className="space-y-2">
          {project.scenes.map((scene) => (
            <SceneCard
              key={scene.id}
              scene={scene}
              voiceName={
                profiles.find((p) => p.id === scene.voice_profile_id)?.name
              }
              onDelete={() => onDeleteScene(scene.id)}
            />
          ))}
        </div>
      )}

      {/* Add Scene Dialog */}
      <AddSceneDialog
        open={addSceneOpen}
        onOpenChange={setAddSceneOpen}
        profiles={profiles}
        onAdd={(data) => {
          onAddScene(data);
          setAddSceneOpen(false);
        }}
      />
    </div>
  );
}

/* ─── Scene Card ────────────────────────────────────────────────────── */

function SceneCard({
  scene,
  voiceName,
  onDelete,
}: {
  scene: DocumentaryScene;
  voiceName?: string;
  onDelete: () => void;
}) {
  return (
    <div className="group glass flex items-start justify-between border rounded-lg p-3 hover:bg-muted/30 transition-colors">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Film className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="font-medium text-sm truncate">
            {scene.title || 'Untitled Scene'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 mt-1 ml-6 text-xs text-muted-foreground">
          {scene.timecode_in && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {scene.timecode_in}
              {scene.timecode_out && ` – ${scene.timecode_out}`}
            </span>
          )}
          {voiceName && (
            <span className="flex items-center gap-1">
              <Mic className="h-3 w-3" />
              {voiceName}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1 line-clamp-2 ml-6">
          {scene.text || '(empty)'}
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
          {title}{' '}
          <span className="text-muted-foreground font-normal">({count})</span>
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
  onSubmit: (data: DocumentaryProjectCreate) => void;
  initialData?: Partial<DocumentaryProjectCreate>;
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
  const [topic, setTopic] = useState(initialData?.topic ?? '');
  const [script, setScript] = useState(initialData?.script ?? '');
  const [style, setStyle] = useState(initialData?.style ?? '');
  const [voiceProfileId, setVoiceProfileId] = useState(
    initialData?.voice_profile_id ?? '',
  );
  const [bgmPreset, setBgmPreset] = useState(initialData?.bgm_preset ?? '');

  const isEdit = !!initialData;

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      topic: topic.trim() || undefined,
      script: script || undefined,
      style: style || undefined,
      voice_profile_id: voiceProfileId || null,
      bgm_preset: bgmPreset || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Documentary Project' : 'New Documentary Project'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the project settings below.'
              : 'Create a new documentary dubbing project with scenes and voice bindings.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="doc-title">Title</Label>
            <Input
              id="doc-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Planet Earth: Mountains"
            />
          </div>
          <div>
            <Label htmlFor="doc-topic">Topic</Label>
            <Input
              id="doc-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Nature documentary"
            />
          </div>
          <div>
            <Label htmlFor="doc-script">Script / Notes</Label>
            <Textarea
              id="doc-script"
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Optional script or production notes…"
              rows={4}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Default Voice</Label>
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
            <div>
              <Label htmlFor="doc-style">Style</Label>
              <Input
                id="doc-style"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                placeholder="e.g., formal, informative"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="doc-bgm">Background Music Preset</Label>
            <Input
              id="doc-bgm"
              value={bgmPreset}
              onChange={(e) => setBgmPreset(e.target.value)}
              placeholder="e.g., orchestral, ambient"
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

/* ─── Add Scene Dialog ──────────────────────────────────────────────── */

function AddSceneDialog({
  open,
  onOpenChange,
  profiles,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profiles: Array<{ id: string; name: string }>;
  onAdd: (data: DocumentarySceneCreate) => void;
}) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [voiceProfileId, setVoiceProfileId] = useState('');
  const [timecodeIn, setTimecodeIn] = useState('00:00:00:00');
  const [timecodeOut, setTimecodeOut] = useState('00:00:05:00');

  const handleSubmit = () => {
    if (!text.trim()) return;
    onAdd({
      title: title.trim() || undefined,
      text,
      voice_profile_id: voiceProfileId || null,
      timecode_in: timecodeIn || undefined,
      timecode_out: timecodeOut || undefined,
    });
    setTitle('');
    setText('');
    setVoiceProfileId('');
    setTimecodeIn('00:00:00:00');
    setTimecodeOut('00:00:05:00');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>Add Scene</DialogTitle>
          <DialogDescription>
            Add a scene with narration text and optional timecode.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="scene-title">Scene Title (optional)</Label>
            <Input
              id="scene-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Opening Sequence"
            />
          </div>
          <div>
            <Label htmlFor="scene-text">Narration Text</Label>
            <Textarea
              id="scene-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter the narration text for this scene…"
              rows={4}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="scene-tc-in">Timecode In</Label>
              <Input
                id="scene-tc-in"
                value={timecodeIn}
                onChange={(e) => setTimecodeIn(e.target.value)}
                placeholder="00:00:00:00"
              />
            </div>
            <div>
              <Label htmlFor="scene-tc-out">Timecode Out</Label>
              <Input
                id="scene-tc-out"
                value={timecodeOut}
                onChange={(e) => setTimecodeOut(e.target.value)}
                placeholder="00:00:05:00"
              />
            </div>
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
          <Button onClick={handleSubmit} disabled={!text.trim()}>
            Add Scene
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
