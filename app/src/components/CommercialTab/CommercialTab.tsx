import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Megaphone,
  Plus,
  Trash2,
  Edit,
  ChevronRight,
  Mic,
  GripVertical,
  Languages,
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
  CommercialProject,
  CommercialProjectCreate,
  CommercialProjectSummary,
  CommercialSegment,
  CommercialSegmentCreate,
  EmotionPreset,
} from '@/lib/api/types';

/* ─── Main Component ─────────────────────────────────────────────────── */

export function CommercialTab() {
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<CommercialProject | null>(null);
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const isPlayerVisible = !!audioUrl;

  const { data: listData, isLoading } = useQuery({
    queryKey: ['commercial-projects'],
    queryFn: () => apiClient.listCommercialProjects(),
  });

  const { data: projectData } = useQuery({
    queryKey: ['commercial-projects', selectedProjectId],
    queryFn: () =>
      selectedProjectId
        ? apiClient.getCommercialProject(selectedProjectId)
        : null,
    enabled: !!selectedProjectId,
  });

  const { data: profiles } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => apiClient.listProfiles(),
  });

  const { data: presetsData } = useQuery({
    queryKey: ['emotion-presets'],
    queryFn: () => apiClient.listEmotionPresets(),
  });

  /* ── Mutations ─────────────────────────────────────────────────── */

  const createProject = useMutation({
    mutationFn: (data: CommercialProjectCreate) =>
      apiClient.createCommercialProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commercial-projects'] });
      setCreateDialogOpen(false);
    },
  });

  const updateProject = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: Partial<CommercialProjectCreate>;
    }) => apiClient.updateCommercialProject(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commercial-projects'] });
      queryClient.invalidateQueries({
        queryKey: ['commercial-projects', selectedProjectId],
      });
      setEditDialogOpen(false);
      setEditingProject(null);
    },
  });

  const deleteProject = useMutation({
    mutationFn: (projectId: string) =>
      apiClient.deleteCommercialProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commercial-projects'] });
      if (selectedProjectId) setSelectedProjectId(null);
    },
  });

  /* ── Loading State ─────────────────────────────────────────────── */

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading commercial projects…</div>
      </div>
    );
  }

  const projects: CommercialProjectSummary[] = listData?.projects ?? [];
  const selectedProject = projectData?.project ?? null;
  const presets: EmotionPreset[] = presetsData?.presets ?? [];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <h2 className="text-2xl font-bold">Commercial Studio</h2>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Commercial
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
              <Megaphone className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                No commercial projects yet.
              </p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Commercial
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
                            <Megaphone className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <h3 className="font-semibold text-base truncate">
                            {proj.name}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-3 ml-10 text-xs text-muted-foreground">
                          <span>{proj.segment_count} segments</span>
                          {proj.target_duration_sec && (
                            <span>{proj.target_duration_sec}s target</span>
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
                            apiClient
                              .getCommercialProject(proj.id)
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
                            if (confirm('Delete this commercial project?')) {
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
              presets={presets}
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-muted rounded-md h-full">
              <ChevronRight className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Select a commercial to view details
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
            target_duration_sec: editingProject.target_duration_sec,
          }}
        />
      )}
    </div>
  );
}

/* ─── Project Detail Panel ──────────────────────────────────────────── */

interface ProjectDetailProps {
  project: CommercialProject;
  profiles: Array<{ id: string; name: string }>;
  presets: EmotionPreset[];
}

function ProjectDetail({ project, profiles, presets }: ProjectDetailProps) {
  const queryClient = useQueryClient();
  const [addSegmentOpen, setAddSegmentOpen] = useState(false);

  const addSegment = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: CommercialSegmentCreate;
    }) => apiClient.addCommercialSegment(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['commercial-projects', project.id],
      });
    },
  });

  const deleteSegment = useMutation({
    mutationFn: ({
      projectId,
      segmentId,
    }: {
      projectId: string;
      segmentId: string;
    }) => apiClient.deleteCommercialSegment(projectId, segmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['commercial-projects', project.id],
      });
    },
  });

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
          <span>{project.segments.length} segments</span>
          {project.target_duration_sec && (
            <span>Target: {project.target_duration_sec}s</span>
          )}
          {project.background_audio_path && (
            <span className="truncate max-w-[250px]">
              BG Audio: {project.background_audio_path.split(/[/\\]/).pop()}
            </span>
          )}
        </div>
      </div>

      {/* Generate Placeholder */}
      <Button variant="secondary" className="w-full" disabled>
        <Megaphone className="h-4 w-4 mr-2" />
        Generate Commercial (coming soon)
      </Button>

      {/* Segments */}
      <SectionHeader
        title="Script Segments"
        icon={<Languages className="h-4 w-4" />}
        count={project.segments.length}
        onAdd={() => setAddSegmentOpen(true)}
      />
      {project.segments.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">
          No script segments yet. Add segments to build your ad script.
        </p>
      ) : (
        <div className="space-y-2">
          {project.segments
            .sort((a, b) => a.sort_index - b.sort_index)
            .map((segment) => (
              <SegmentCard
                key={segment.id}
                segment={segment}
                voiceName={
                  profiles.find((p) => p.id === segment.voice_profile_id)?.name
                }
                emotionName={
                  presets.find((p) => p.id === segment.emotion_preset_id)?.name
                }
                onDelete={() =>
                  deleteSegment.mutate({
                    projectId: project.id,
                    segmentId: segment.id,
                  })
                }
              />
            ))}
        </div>
      )}

      {/* Add Segment Dialog */}
      <AddSegmentDialog
        open={addSegmentOpen}
        onOpenChange={setAddSegmentOpen}
        profiles={profiles}
        presets={presets}
        onAdd={(data) => {
          addSegment.mutate(
            { projectId: project.id, data },
            {
              onSuccess: () => setAddSegmentOpen(false),
            },
          );
        }}
      />
    </div>
  );
}

/* ─── Segment Card ───────────────────────────────────────────────────── */

function SegmentCard({
  segment,
  voiceName,
  emotionName,
  onDelete,
}: {
  segment: CommercialSegment;
  voiceName?: string;
  emotionName?: string;
  onDelete: () => void;
}) {
  return (
    <div className="group glass flex items-start justify-between border rounded-lg p-3 hover:bg-muted/30 transition-colors">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Languages className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-xs px-2 py-0.5 rounded-full bg-muted font-medium uppercase">
            {segment.language}
          </span>
          {voiceName && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Mic className="h-3 w-3" />
              {voiceName}
            </span>
          )}
          {emotionName && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
              {emotionName}
            </span>
          )}
          {segment.status && segment.status !== 'draft' && (
            <span
              className={cn(
                'text-xs px-2 py-0.5 rounded-full font-medium',
                segment.status === 'done' && 'bg-green-100 text-green-700',
                segment.status === 'generating' &&
                  'bg-yellow-100 text-yellow-700',
                segment.status === 'failed' && 'bg-red-100 text-red-700',
              )}
            >
              {segment.status}
            </span>
          )}
        </div>
        <p className="text-sm mt-1.5 ml-6 line-clamp-3">{segment.text}</p>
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
  onSubmit: (data: CommercialProjectCreate) => void;
  initialData?: Partial<CommercialProjectCreate>;
}

function ProjectFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
}: ProjectFormDialogProps) {
  const [name, setName] = useState(initialData?.name ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [targetDuration, setTargetDuration] = useState(
    initialData?.target_duration_sec != null
      ? String(initialData.target_duration_sec)
      : '',
  );

  const isEdit = !!initialData;

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      target_duration_sec: targetDuration ? parseFloat(targetDuration) : null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Commercial' : 'New Commercial'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the commercial settings.'
              : 'Create a commercial advertisement voice-over project.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="comm-name">Name</Label>
            <Input
              id="comm-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Summer Sale Promo"
            />
          </div>
          <div>
            <Label htmlFor="comm-desc">Description</Label>
            <Textarea
              id="comm-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the commercial…"
              rows={2}
            />
          </div>
          <div>
            <Label htmlFor="comm-duration">Target Duration (seconds)</Label>
            <Input
              id="comm-duration"
              type="number"
              min={1}
              step={1}
              value={targetDuration}
              onChange={(e) => setTargetDuration(e.target.value)}
              placeholder="e.g., 30"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim()}>
            {isEdit ? 'Save Changes' : 'Create Commercial'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Add Segment Dialog ─────────────────────────────────────────────── */

function AddSegmentDialog({
  open,
  onOpenChange,
  profiles,
  presets,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profiles: Array<{ id: string; name: string }>;
  presets: EmotionPreset[];
  onAdd: (data: CommercialSegmentCreate) => void;
}) {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('en');
  const [voiceProfileId, setVoiceProfileId] = useState('');
  const [voiceName, setVoiceName] = useState('');
  const [emotionPresetId, setEmotionPresetId] = useState('');

  const handleSubmit = () => {
    if (!text.trim()) return;
    onAdd({
      text,
      language,
      voice_profile_id: voiceProfileId || null,
      voice_name: voiceName.trim() || undefined,
      emotion_preset_id: emotionPresetId || null,
    });
    setText('');
    setLanguage('en');
    setVoiceProfileId('');
    setVoiceName('');
    setEmotionPresetId('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>Add Script Segment</DialogTitle>
          <DialogDescription>
            Add a segment of the ad script with voice, emotion preset, and
            language settings.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="seg-text">Script Text</Label>
            <Textarea
              id="seg-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="The narration or voice-over line…"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue placeholder="Select language…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="zh">Chinese</SelectItem>
                  <SelectItem value="ja">Japanese</SelectItem>
                  <SelectItem value="ko">Korean</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                  <SelectItem value="de">German</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                </SelectContent>
              </Select>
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Voice Name (override)</Label>
              <Input
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                placeholder="e.g., Announcer"
              />
            </div>
            <div>
              <Label>Emotion Preset</Label>
              <Select
                value={emotionPresetId}
                onValueChange={setEmotionPresetId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select emotion…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {presets.map((preset) => (
                    <SelectItem key={preset.id} value={preset.id}>
                      {preset.name}
                      {preset.category ? ` (${preset.category})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!text.trim()}>
            Add Segment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
