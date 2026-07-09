import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Music,
  Plus,
  Trash2,
  Edit,
  ChevronRight,
  Play,
  Loader,
  AlertCircle,
  Tag,
  Clock,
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
import { Slider } from '@/components/ui/slider';
import { apiClient } from '@/lib/api/client';
import { BOTTOM_SAFE_AREA_PADDING } from '@/lib/constants/ui';
import { cn } from '@/lib/utils/cn';
import { usePlayerStore } from '@/stores/playerStore';
import type {
  MusicProject,
  MusicProjectCreate,
  MusicStyle,
} from '@/lib/api/types';

/* ─── Main Component ─────────────────────────────────────────────────── */

export function MusicTab() {
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<MusicProject | null>(null);
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const isPlayerVisible = !!audioUrl;

  const { data: listData, isLoading } = useQuery({
    queryKey: ['music-projects'],
    queryFn: () => apiClient.listMusicProjects(),
  });

  const { data: projectData } = useQuery({
    queryKey: ['music-projects', selectedProjectId],
    queryFn: () =>
      selectedProjectId ? apiClient.getMusicProject(selectedProjectId) : null,
    enabled: !!selectedProjectId,
  });

  const { data: stylesData } = useQuery({
    queryKey: ['music-styles'],
    queryFn: () => apiClient.listMusicStyles(),
  });

  /* ── Mutations ─────────────────────────────────────────────────── */

  const createProject = useMutation({
    mutationFn: (data: MusicProjectCreate) =>
      apiClient.createMusicProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['music-projects'] });
      setCreateDialogOpen(false);
    },
  });

  const updateProject = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: Partial<MusicProjectCreate>;
    }) => apiClient.updateMusicProject(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['music-projects'] });
      queryClient.invalidateQueries({
        queryKey: ['music-projects', selectedProjectId],
      });
      setEditDialogOpen(false);
      setEditingProject(null);
    },
  });

  const deleteProject = useMutation({
    mutationFn: (projectId: string) => apiClient.deleteMusicProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['music-projects'] });
      if (selectedProjectId) setSelectedProjectId(null);
    },
  });

  /* ── Loading State ─────────────────────────────────────────────── */

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading music projects…</div>
      </div>
    );
  }

  const projects: MusicProject[] = listData?.projects ?? [];
  const selectedProject = projectData?.project ?? null;
  const styles: MusicStyle[] = stylesData?.styles ?? [];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <h2 className="text-2xl font-bold">Music Studio</h2>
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
              <Music className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                No music projects yet.
              </p>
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
                      isSelected &&
                        'ring-2 ring-primary bg-primary/5 border-primary',
                    )}
                    onClick={() =>
                      setSelectedProjectId(isSelected ? null : proj.id)
                    }
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                            <Music className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <h3 className="font-semibold text-base truncate">
                            {proj.name}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-3 ml-10 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {proj.duration}s
                          </span>
                          {proj.style && (
                            <span className="flex items-center gap-1">
                              <Tag className="h-3 w-3" />
                              {proj.style}
                            </span>
                          )}
                          {proj.prompt && (
                            <span className="truncate max-w-[200px]">
                              &quot;{proj.prompt}&quot;
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            apiClient.getMusicProject(proj.id).then((res) => {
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
                            if (confirm('Delete this music project?')) {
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
            <ProjectDetail project={selectedProject} styles={styles} />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-muted rounded-md h-full">
              <ChevronRight className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Select a music project to view details
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create Dialog */}
      <ProjectFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={(data) => createProject.mutate(data)}
        styles={styles}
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
            updateProject.mutate({ projectId: editingProject.id, data })
          }
          initialData={{
            name: editingProject.name,
            description: editingProject.description,
            prompt: editingProject.prompt,
            style: editingProject.style,
            duration: editingProject.duration,
          }}
          styles={styles}
        />
      )}
    </div>
  );
}

/* ─── Project Detail Panel ──────────────────────────────────────────── */

interface ProjectDetailProps {
  project: MusicProject;
  styles: MusicStyle[];
}

function ProjectDetail({ project, styles }: ProjectDetailProps) {
  const queryClient = useQueryClient();
  const [generateOpen, setGenerateOpen] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);

  /* Poll task status */
  const { data: taskStatus } = useQuery({
    queryKey: ['music-task', taskId],
    queryFn: () => (taskId ? apiClient.getMusicTaskStatus(taskId) : null),
    enabled: !!taskId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'completed' || status === 'failed' ? false : 2000;
    },
  });

  const styleInfo = project.style
    ? styles.find((s) => s.id === project.style || s.name === project.style)
    : null;

  return (
    <div className="space-y-6">
      {/* Meta */}
      <div>
        <h3 className="text-lg font-semibold">{project.name}</h3>
        {project.description && (
          <p className="text-sm text-muted-foreground mt-1">
            {project.description}
          </p>
        )}
        <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {project.duration}s
          </span>
          {styleInfo && (
            <span className="flex items-center gap-1">
              <Tag className="h-3.5 w-3.5" />
              {styleInfo.name}
              {styleInfo.category && styleInfo.category !== 'general' && (
                <span className="text-xs">({styleInfo.category})</span>
              )}
            </span>
          )}
        </div>
        {project.prompt && (
          <div className="mt-3 p-3 rounded-md bg-muted/50 border glass">
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Prompt
            </p>
            <p className="text-sm">{project.prompt}</p>
          </div>
        )}
      </div>

      {/* Generate Button */}
      <Button
        variant="secondary"
        className="w-full"
        onClick={() => setGenerateOpen(true)}
      >
        <Music className="h-4 w-4 mr-2" />
        Generate Music (coming soon)
      </Button>

      {/* Generation Task Status */}
      {taskId && taskStatus && (
        <div className="glass-card border rounded-lg p-4">
          <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Loader
              className={cn(
                'h-4 w-4',
                taskStatus.status === 'running' && 'animate-spin',
              )}
            />
            Generation Status: {taskStatus.status}
          </h4>
          {taskStatus.status === 'running' && (
            <div className="space-y-2">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.round(taskStatus.progress * 100)}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {Math.round(taskStatus.progress * 100)}%
              </p>
            </div>
          )}
          {taskStatus.status === 'completed' && taskStatus.output_path && (
            <div className="flex items-center gap-2 mt-2">
              <Play className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-600 font-medium">
                Generation complete!
              </span>
            </div>
          )}
          {taskStatus.status === 'failed' && (
            <div className="flex items-center gap-2 mt-2 text-red-600">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm">
                {taskStatus.error ?? 'Generation failed'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Output Paths */}
      {project.output_paths.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-2">
            Generated Files ({project.output_paths.length})
          </h4>
          <div className="space-y-1">
            {project.output_paths.map((path, idx) => (
              <div
                key={idx}
                className="text-xs text-muted-foreground p-2 bg-muted/30 rounded truncate"
              >
                {path.split(/[/\\]/).pop()}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Style Browser */}
      {styles.length > 0 && (
        <StyleBrowser styles={styles} />
      )}

      {/* Generate Dialog */}
      <GenerateDialog
        open={generateOpen}
        onOpenChange={setGenerateOpen}
        project={project}
        styles={styles}
        onGenerate={(task) => {
          setTaskId(task.task_id);
          setTaskError(null);
          setGenerateOpen(false);
        }}
        onError={(err) => {
          setTaskError(err);
          setGenerateOpen(false);
        }}
      />
    </div>
  );
}

/* ─── Style Browser ──────────────────────────────────────────────────── */

function StyleBrowser({ styles }: { styles: MusicStyle[] }) {
  const categories = [...new Set(styles.map((s) => s.category))];

  return (
    <div className="glass-card border rounded-lg p-4">
      <h4 className="font-semibold text-sm mb-3">
        Available Styles ({styles.length})
      </h4>
      <div className="space-y-3">
        {categories.map((cat) => (
          <div key={cat}>
            <p className="text-xs font-medium text-muted-foreground mb-1.5 capitalize">
              {cat}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {styles
                .filter((s) => s.category === cat)
                .map((style) => (
                  <span
                    key={style.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted text-xs"
                    title={style.description || style.name}
                  >
                    <Tag className="h-3 w-3" />
                    {style.name}
                  </span>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Project Form Dialog ───────────────────────────────────────────── */

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: MusicProjectCreate) => void;
  initialData?: Partial<MusicProjectCreate>;
  styles: MusicStyle[];
}

function ProjectFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  styles,
}: ProjectFormDialogProps) {
  const [name, setName] = useState(initialData?.name ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [prompt, setPrompt] = useState(initialData?.prompt ?? '');
  const [style, setStyle] = useState(initialData?.style ?? '');
  const [duration, setDuration] = useState(
    initialData?.duration != null ? String(initialData.duration) : '30',
  );

  const isEdit = !!initialData;

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      prompt: prompt.trim() || undefined,
      style: style || null,
      duration: duration ? parseFloat(duration) : undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Music Project' : 'New Music Project'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the music project settings.'
              : 'Create a new AI music generation project with a text prompt and style.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="music-name">Name</Label>
            <Input
              id="music-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Ambient Background"
            />
          </div>
          <div>
            <Label htmlFor="music-desc">Description</Label>
            <Textarea
              id="music-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the music project…"
              rows={2}
            />
          </div>
          <div>
            <Label htmlFor="music-prompt">Generation Prompt</Label>
            <Textarea
              id="music-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A calm piano melody with soft strings, cinematic atmosphere…"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Style</Label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger>
                  <SelectValue placeholder="Select style…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {styles.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="music-duration">Duration (seconds)</Label>
              <Input
                id="music-duration"
                type="number"
                min={1}
                max={300}
                step={1}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="30"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim()}>
            {isEdit ? 'Save Changes' : 'Create Project'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Generate Dialog ────────────────────────────────────────────────── */

function GenerateDialog({
  open,
  onOpenChange,
  project,
  styles,
  onGenerate,
  onError,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: MusicProject;
  styles: MusicStyle[];
  onGenerate: (task: { task_id: string }) => void;
  onError: (error: string) => void;
}) {
  const [prompt, setPrompt] = useState(project.prompt);
  const [style, setStyle] = useState(project.style ?? '');
  const [duration, setDuration] = useState(project.duration);
  const [temperature, setTemperature] = useState(1.0);
  const [topK, setTopK] = useState(250);
  const [guidanceScale, setGuidanceScale] = useState(3.0);

  const generateMutation = useMutation({
    mutationFn: () =>
      apiClient.generateMusic({
        prompt,
        duration,
        temperature,
        top_k: topK,
        guidance_scale: guidanceScale,
        style: style || null,
      }),
    onSuccess: (task) => {
      onGenerate(task);
    },
    onError: (err) => {
      onError(err instanceof Error ? err.message : 'Generation failed');
    },
  });

  const handleSubmit = () => {
    if (!prompt.trim()) return;
    generateMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>Generate Music</DialogTitle>
          <DialogDescription>
            Configure MusicGen parameters and generate background music from
            your prompt.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="gen-prompt">Prompt</Label>
            <Textarea
              id="gen-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the music you want to generate…"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Style Tag</Label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger>
                  <SelectValue placeholder="Select style…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {styles.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="gen-duration">Duration (s)</Label>
              <Input
                id="gen-duration"
                type="number"
                min={1}
                max={300}
                step={1}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              />
            </div>
          </div>

          {/* Temperature */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label className="text-xs">Temperature</Label>
              <span className="text-xs text-muted-foreground">
                {temperature.toFixed(1)}
              </span>
            </div>
            <Slider
              value={[temperature]}
              onValueChange={([v]) => setTemperature(v)}
              min={0.1}
              max={3.0}
              step={0.1}
            />
          </div>

          {/* Top-K */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label className="text-xs">Top-K</Label>
              <span className="text-xs text-muted-foreground">{topK}</span>
            </div>
            <Slider
              value={[topK]}
              onValueChange={([v]) => setTopK(v)}
              min={1}
              max={1000}
              step={1}
            />
          </div>

          {/* Guidance Scale */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label className="text-xs">Guidance Scale</Label>
              <span className="text-xs text-muted-foreground">
                {guidanceScale.toFixed(1)}
              </span>
            </div>
            <Slider
              value={[guidanceScale]}
              onValueChange={([v]) => setGuidanceScale(v)}
              min={1.0}
              max={20.0}
              step={0.5}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!prompt.trim() || generateMutation.isPending}
          >
            {generateMutation.isPending ? (
              <>
                <Loader className="h-4 w-4 mr-2 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Music className="h-4 w-4 mr-2" />
                Generate
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
