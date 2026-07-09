import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Microphone,
  Plus,
  Trash2,
  Edit,
  MessageSquare,
  ChevronRight,
  Mic,
  User,
  Users,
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
  PodcastProject,
  PodcastProjectCreate,
  PodcastProjectSummary,
  PodcastTurn,
  PodcastTurnCreate,
} from '@/lib/api/types';

/* ─── Main Component ─────────────────────────────────────────────────── */

export function PodcastTab() {
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<PodcastProject | null>(null);
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const isPlayerVisible = !!audioUrl;

  const { data: listData, isLoading } = useQuery({
    queryKey: ['podcast-projects'],
    queryFn: () => apiClient.listPodcastProjects(),
  });

  const { data: projectData } = useQuery({
    queryKey: ['podcast-projects', selectedProjectId],
    queryFn: () =>
      selectedProjectId ? apiClient.getPodcastProject(selectedProjectId) : null,
    enabled: !!selectedProjectId,
  });

  const { data: profiles } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => apiClient.listProfiles(),
  });

  /* ── Mutations ─────────────────────────────────────────────────── */

  const createProject = useMutation({
    mutationFn: (data: PodcastProjectCreate) =>
      apiClient.createPodcastProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['podcast-projects'] });
      setCreateDialogOpen(false);
    },
  });

  const updateProject = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: Partial<PodcastProjectCreate>;
    }) => apiClient.updatePodcastProject(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['podcast-projects'] });
      queryClient.invalidateQueries({
        queryKey: ['podcast-projects', selectedProjectId],
      });
      setEditDialogOpen(false);
      setEditingProject(null);
    },
  });

  const deleteProject = useMutation({
    mutationFn: (projectId: string) => apiClient.deletePodcastProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['podcast-projects'] });
      if (selectedProjectId) setSelectedProjectId(null);
    },
  });

  const addTurn = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: PodcastTurnCreate;
    }) => apiClient.addPodcastTurn(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['podcast-projects', selectedProjectId],
      });
    },
  });

  const deleteTurn = useMutation({
    mutationFn: ({
      projectId,
      turnId,
    }: {
      projectId: string;
      turnId: string;
    }) => apiClient.deletePodcastTurn(projectId, turnId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['podcast-projects', selectedProjectId],
      });
    },
  });

  /* ── Loading State ─────────────────────────────────────────────── */

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading podcast projects…</div>
      </div>
    );
  }

  const projects: PodcastProjectSummary[] = listData?.projects ?? [];
  const selectedProject = projectData?.project ?? null;

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <h2 className="text-2xl font-bold">Podcast Studio</h2>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Podcast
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
              <Microphone className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No podcast projects yet.</p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Podcast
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
                            <Microphone className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <h3 className="font-semibold text-base truncate">{proj.title}</h3>
                        </div>
                        <div className="flex flex-wrap gap-3 ml-10 text-xs text-muted-foreground">
                          {proj.topic && <span>{proj.topic}</span>}
                          <span>{proj.turn_count} turns</span>
                          {proj.template_id && (
                            <span className="text-primary">Template: {proj.template_id}</span>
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
                              .getPodcastProject(proj.id)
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
                            if (confirm('Delete this podcast project?')) {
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
              onAddTurn={(data) =>
                addTurn.mutate({ projectId: selectedProject.id, data })
              }
              onDeleteTurn={(turnId) =>
                deleteTurn.mutate({ projectId: selectedProject.id, turnId })
              }
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-muted rounded-md h-full">
              <ChevronRight className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Select a podcast to view details</p>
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
            updateProject.mutate({ projectId: editingProject.id, data })
          }
          initialData={{
            title: editingProject.title,
            description: editingProject.description,
            host_profile_id: editingProject.host_profile_id,
            guest_profile_id: editingProject.guest_profile_id,
            topic: editingProject.topic,
          }}
          profiles={profiles ?? []}
        />
      )}
    </div>
  );
}

/* ─── Project Detail Panel ──────────────────────────────────────────── */

interface ProjectDetailProps {
  project: PodcastProject;
  profiles: Array<{ id: string; name: string }>;
  onAddTurn: (data: PodcastTurnCreate) => void;
  onDeleteTurn: (turnId: string) => void;
}

function ProjectDetail({
  project,
  profiles,
  onAddTurn,
  onDeleteTurn,
}: ProjectDetailProps) {
  const [addTurnOpen, setAddTurnOpen] = useState(false);

  const hostName = profiles.find((p) => p.id === project.host_profile_id)?.name;
  const guestName = profiles.find((p) => p.id === project.guest_profile_id)?.name;

  return (
    <div className="space-y-6">
      {/* Meta */}
      <div>
        <h3 className="text-lg font-semibold">{project.title}</h3>
        {project.description && (
          <p className="text-sm text-muted-foreground mt-1">{project.description}</p>
        )}
        {project.topic && (
          <p className="text-sm text-muted-foreground mt-1">
            Topic: {project.topic}
          </p>
        )}
        <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
          <span>{project.turns.length} turns</span>
          {hostName && (
            <span className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              Host: {hostName}
            </span>
          )}
          {guestName && (
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              Guest: {guestName}
            </span>
          )}
        </div>
      </div>

      {/* Generate Placeholder */}
      <Button variant="secondary" className="w-full" disabled>
        <Microphone className="h-4 w-4 mr-2" />
        Generate Podcast (coming soon)
      </Button>

      {/* Template Section */}
      <TemplateSection projectId={project.id} profiles={profiles} />

      {/* Turns */}
      <SectionHeader
        title="Conversation"
        icon={<MessageSquare className="h-4 w-4" />}
        count={project.turns.length}
        onAdd={() => setAddTurnOpen(true)}
      />
      {project.turns.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">No turns yet.</p>
      ) : (
        <div className="space-y-2">
          {project.turns.map((turn) => (
            <TurnCard
              key={turn.id}
              turn={turn}
              voiceName={
                profiles.find((p) => p.id === turn.voice_profile_id)?.name
              }
              onDelete={() => onDeleteTurn(turn.id)}
            />
          ))}
        </div>
      )}

      {/* Add Turn Dialog */}
      <AddTurnDialog
        open={addTurnOpen}
        onOpenChange={setAddTurnOpen}
        profiles={profiles}
        onAdd={(data) => {
          onAddTurn(data);
          setAddTurnOpen(false);
        }}
      />
    </div>
  );
}

/* ─── Template Section ──────────────────────────────────────────────── */

function TemplateSection({
  projectId,
  profiles,
}: {
  projectId: string;
  profiles: Array<{ id: string; name: string }>;
}) {
  const queryClient = useQueryClient();
  const { data: templatesData } = useQuery({
    queryKey: ['podcast-templates'],
    queryFn: () => apiClient.listPodcastTemplates(),
  });

  const applyTemplate = useMutation({
    mutationFn: (templateId: string) =>
      apiClient.applyPodcastTemplate(projectId, templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['podcast-projects', projectId] });
    },
  });

  const templates = templatesData?.templates ?? [];

  if (templates.length === 0) return null;

  return (
    <div className="glass-card border rounded-lg p-4">
      <h4 className="font-semibold text-sm mb-3">Templates</h4>
      <div className="flex flex-wrap gap-2">
        {templates.map((tmpl) => (
          <Button
            key={tmpl.id}
            variant="outline"
            size="sm"
            onClick={() => applyTemplate.mutate(tmpl.id)}
            disabled={applyTemplate.isPending}
          >
            {tmpl.name}
          </Button>
        ))}
      </div>
    </div>
  );
}

/* ─── Turn Card ─────────────────────────────────────────────────────── */

function TurnCard({
  turn,
  voiceName,
  onDelete,
}: {
  turn: PodcastTurn;
  voiceName?: string;
  onDelete: () => void;
}) {
  return (
    <div className="group glass flex items-start justify-between border rounded-lg p-3 hover:bg-muted/30 transition-colors">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="font-semibold text-sm text-primary">{turn.speaker}</span>
          {voiceName && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Mic className="h-3 w-3" />
              {voiceName}
            </span>
          )}
        </div>
        <p className="text-sm mt-1 ml-6 line-clamp-2">{turn.text}</p>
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
  onSubmit: (data: PodcastProjectCreate) => void;
  initialData?: Partial<PodcastProjectCreate>;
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
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [topic, setTopic] = useState(initialData?.topic ?? '');
  const [hostProfileId, setHostProfileId] = useState(
    initialData?.host_profile_id ?? '',
  );
  const [guestProfileId, setGuestProfileId] = useState(
    initialData?.guest_profile_id ?? '',
  );

  const isEdit = !!initialData;

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      topic: topic.trim() || undefined,
      host_profile_id: hostProfileId || null,
      guest_profile_id: guestProfileId || null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Podcast' : 'New Podcast'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the podcast settings.'
              : 'Create a new podcast with host/guest voices and a conversation template.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="pod-title">Title</Label>
            <Input
              id="pod-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Tech Trends Weekly"
            />
          </div>
          <div>
            <Label htmlFor="pod-desc">Description</Label>
            <Textarea
              id="pod-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the podcast…"
              rows={2}
            />
          </div>
          <div>
            <Label htmlFor="pod-topic">Topic</Label>
            <Input
              id="pod-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., AI & Machine Learning"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Host Voice</Label>
              <Select value={hostProfileId} onValueChange={setHostProfileId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select host…" />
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
              <Label>Guest Voice</Label>
              <Select value={guestProfileId} onValueChange={setGuestProfileId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select guest…" />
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
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!title.trim()}>
            {isEdit ? 'Save Changes' : 'Create Podcast'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Add Turn Dialog ───────────────────────────────────────────────── */

function AddTurnDialog({
  open,
  onOpenChange,
  profiles,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profiles: Array<{ id: string; name: string }>;
  onAdd: (data: PodcastTurnCreate) => void;
}) {
  const [speaker, setSpeaker] = useState('');
  const [text, setText] = useState('');
  const [voiceProfileId, setVoiceProfileId] = useState('');

  const handleSubmit = () => {
    if (!speaker.trim() || !text.trim()) return;
    onAdd({
      speaker: speaker.trim(),
      text,
      voice_profile_id: voiceProfileId || null,
    });
    setSpeaker('');
    setText('');
    setVoiceProfileId('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>Add Turn</DialogTitle>
          <DialogDescription>
            Add a conversation turn with speaker, text, and optional voice.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="turn-speaker">Speaker</Label>
              <Input
                id="turn-speaker"
                value={speaker}
                onChange={(e) => setSpeaker(e.target.value)}
                placeholder="e.g., Host, Guest, Alice"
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
          <div>
            <Label htmlFor="turn-text">Text</Label>
            <Textarea
              id="turn-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What does this speaker say?"
              rows={4}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!speaker.trim() || !text.trim()}>
            Add Turn
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
