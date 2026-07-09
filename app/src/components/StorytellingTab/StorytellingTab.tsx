import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookText,
  Plus,
  Trash2,
  Edit,
  User,
  FileText,
  Music,
  ChevronRight,
  Mic,
  Play,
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { apiClient } from '@/lib/api/client';
import { BOTTOM_SAFE_AREA_PADDING } from '@/lib/constants/ui';
import { cn } from '@/lib/utils/cn';
import { usePlayerStore } from '@/stores/playerStore';
import type {
  StorytellingProject,
  StorytellingProjectCreate,
  StorytellingProjectSummary,
  StoryCharacter,
  StoryCharacterCreate,
  StoryParagraph,
  StoryParagraphCreate,
} from '@/lib/api/types';

/* ─── Main Component ─────────────────────────────────────────────────── */

export function StorytellingTab() {
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<StorytellingProject | null>(
    null,
  );
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const isPlayerVisible = !!audioUrl;

  const { data: listData, isLoading } = useQuery({
    queryKey: ['storytelling-projects'],
    queryFn: () => apiClient.listStorytellingProjects(),
  });

  const { data: projectData } = useQuery({
    queryKey: ['storytelling-projects', selectedProjectId],
    queryFn: () =>
      selectedProjectId
        ? apiClient.getStorytellingProject(selectedProjectId)
        : null,
    enabled: !!selectedProjectId,
  });

  const { data: profiles } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => apiClient.listProfiles(),
  });

  /* ── Mutations ─────────────────────────────────────────────────── */

  const createProject = useMutation({
    mutationFn: (data: StorytellingProjectCreate) =>
      apiClient.createStorytellingProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storytelling-projects'] });
      setCreateDialogOpen(false);
    },
  });

  const updateProject = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: Partial<StorytellingProjectCreate>;
    }) => apiClient.updateStorytellingProject(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storytelling-projects'] });
      queryClient.invalidateQueries({
        queryKey: ['storytelling-projects', selectedProjectId],
      });
      setEditDialogOpen(false);
      setEditingProject(null);
    },
  });

  const deleteProject = useMutation({
    mutationFn: (projectId: string) =>
      apiClient.deleteStorytellingProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storytelling-projects'] });
      if (selectedProjectId) setSelectedProjectId(null);
    },
  });

  const addCharacter = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: StoryCharacterCreate;
    }) => apiClient.addStorytellingCharacter(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['storytelling-projects', selectedProjectId],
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
    }) => apiClient.deleteStorytellingCharacter(projectId, characterId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['storytelling-projects', selectedProjectId],
      });
    },
  });

  const addParagraph = useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: StoryParagraphCreate;
    }) => apiClient.addStorytellingParagraph(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['storytelling-projects', selectedProjectId],
      });
    },
  });

  const deleteParagraph = useMutation({
    mutationFn: ({
      projectId,
      paragraphId,
    }: {
      projectId: string;
      paragraphId: string;
    }) => apiClient.deleteStorytellingParagraph(projectId, paragraphId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['storytelling-projects', selectedProjectId],
      });
    },
  });

  /* ── Loading State ─────────────────────────────────────────────── */

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading storytelling projects…</div>
      </div>
    );
  }

  const projects: StorytellingProjectSummary[] = listData?.projects ?? [];
  const selectedProject = projectData?.project ?? null;

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <h2 className="text-2xl font-bold">Storytelling Studio</h2>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Story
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
              <BookText className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No storytelling projects yet.</p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Story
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
                            <BookText className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <h3 className="font-semibold text-base truncate">{proj.title}</h3>
                        </div>
                        <div className="flex flex-wrap gap-3 ml-10 text-xs text-muted-foreground">
                          {proj.genre && <span>{proj.genre}</span>}
                          {proj.target_age && <span>Ages {proj.target_age}</span>}
                          <span>{proj.character_count} characters</span>
                          <span>{proj.paragraph_count} paragraphs</span>
                          {proj.sfx_enabled && (
                            <span className="text-primary">SFX enabled</span>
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
                              .getStorytellingProject(proj.id)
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
                            if (confirm('Delete this storytelling project?')) {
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
              onAddCharacter={(data) =>
                addCharacter.mutate({ projectId: selectedProject.id, data })
              }
              onDeleteCharacter={(characterId) =>
                deleteCharacter.mutate({
                  projectId: selectedProject.id,
                  characterId,
                })
              }
              onAddParagraph={(data) =>
                addParagraph.mutate({ projectId: selectedProject.id, data })
              }
              onDeleteParagraph={(paragraphId) =>
                deleteParagraph.mutate({
                  projectId: selectedProject.id,
                  paragraphId,
                })
              }
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-muted rounded-md h-full">
              <ChevronRight className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Select a story to view details</p>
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
            genre: editingProject.genre,
            target_age: editingProject.target_age,
            voice_profile_id: editingProject.voice_profile_id,
            sfx_enabled: editingProject.sfx_enabled,
          }}
          profiles={profiles ?? []}
        />
      )}
    </div>
  );
}

/* ─── Project Detail Panel ──────────────────────────────────────────── */

interface ProjectDetailProps {
  project: StorytellingProject;
  profiles: Array<{ id: string; name: string }>;
  onAddCharacter: (data: StoryCharacterCreate) => void;
  onDeleteCharacter: (characterId: string) => void;
  onAddParagraph: (data: StoryParagraphCreate) => void;
  onDeleteParagraph: (paragraphId: string) => void;
}

function ProjectDetail({
  project,
  profiles,
  onAddCharacter,
  onDeleteCharacter,
  onAddParagraph,
  onDeleteParagraph,
}: ProjectDetailProps) {
  const [addCharacterOpen, setAddCharacterOpen] = useState(false);
  const [addParagraphOpen, setAddParagraphOpen] = useState(false);

  /* Build character lookup for paragraph binding */
  const characterMap = new Map(project.characters.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      {/* Meta */}
      <div>
        <h3 className="text-lg font-semibold">{project.title}</h3>
        <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
          {project.genre && <span>Genre: {project.genre}</span>}
          {project.target_age && <span>Age: {project.target_age}</span>}
          <span>{project.characters.length} characters</span>
          <span>{project.paragraphs.length} paragraphs</span>
          {project.voice_profile_id && (
            <span>
              Narrator:{' '}
              {profiles.find((p) => p.id === project.voice_profile_id)?.name ??
                project.voice_profile_id}
            </span>
          )}
          {project.sfx_enabled && (
            <span className="text-primary font-medium">SFX enabled</span>
          )}
        </div>
      </div>

      {/* Generate Placeholder */}
      <Button variant="secondary" className="w-full" disabled>
        <Play className="h-4 w-4 mr-2" />
        Generate Story Narration (coming soon)
      </Button>

      {/* SFX Library Section */}
      <SfxLibrarySection projectId={project.id} />

      {/* Characters */}
      <SectionHeader
        title="Characters"
        icon={<User className="h-4 w-4" />}
        count={project.characters.length}
        onAdd={() => setAddCharacterOpen(true)}
      />
      {project.characters.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">
          No characters defined yet.
        </p>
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

      {/* Paragraphs */}
      <SectionHeader
        title="Paragraphs"
        icon={<FileText className="h-4 w-4" />}
        count={project.paragraphs.length}
        onAdd={() => setAddParagraphOpen(true)}
      />
      {project.paragraphs.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">No paragraphs yet.</p>
      ) : (
        <div className="space-y-2">
          {project.paragraphs.map((para) => {
            const char = para.character_id
              ? characterMap.get(para.character_id)
              : undefined;
            return (
              <ParagraphCard
                key={para.id}
                paragraph={para}
                characterName={char?.name}
                onDelete={() => onDeleteParagraph(para.id)}
              />
            );
          })}
        </div>
      )}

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

      {/* Add Paragraph Dialog */}
      <AddParagraphDialog
        open={addParagraphOpen}
        onOpenChange={setAddParagraphOpen}
        characters={project.characters}
        onAdd={(data) => {
          onAddParagraph(data);
          setAddParagraphOpen(false);
        }}
      />
    </div>
  );
}

/* ─── SFX Library Section ───────────────────────────────────────────── */

function SfxLibrarySection({ projectId: _projectId }: { projectId: string }) {
  const { data: categoriesData } = useQuery({
    queryKey: ['sfx-categories'],
    queryFn: () => apiClient.listSfxCategories(),
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const { data: sfxData } = useQuery({
    queryKey: ['sfx-library', selectedCategory],
    queryFn: () =>
      apiClient.listSfxLibrary(
        selectedCategory === 'all' ? undefined : selectedCategory,
      ),
  });

  const categories = categoriesData?.categories ?? [];
  const sfxItems = sfxData?.sfx ?? [];

  return (
    <div className="glass-card border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-sm flex items-center gap-2">
          <Music className="h-4 w-4" />
          SFX Library
        </h4>
        {categories.length > 0 && (
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-40 h-8 text-xs">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {sfxItems.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">No sound effects available.</p>
      ) : (
        <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
          {sfxItems.map((sfx) => (
            <div
              key={sfx.id}
              className="flex items-center gap-2 p-2 rounded border bg-muted/30 text-xs"
            >
              <Music className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{sfx.name}</span>
              <span className="text-muted-foreground ml-auto shrink-0">{sfx.category}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Character Card ────────────────────────────────────────────────── */

function CharacterCard({
  character,
  voiceName,
  onDelete,
}: {
  character: StoryCharacter;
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
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Mic className="h-3 w-3" />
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

/* ─── Paragraph Card ────────────────────────────────────────────────── */

function ParagraphCard({
  paragraph,
  characterName,
  onDelete,
}: {
  paragraph: StoryParagraph;
  characterName?: string;
  onDelete: () => void;
}) {
  return (
    <div className="group glass flex items-start justify-between border rounded-lg p-3 hover:bg-muted/30 transition-colors">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
          {paragraph.is_dialogue && (
            <span className="text-xs font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
              DIALOGUE
            </span>
          )}
          {characterName && (
            <span className="text-xs text-muted-foreground">
              {characterName}
            </span>
          )}
        </div>
        <p className="text-sm mt-1 ml-6 line-clamp-2">{paragraph.text}</p>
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
  onSubmit: (data: StorytellingProjectCreate) => void;
  initialData?: Partial<StorytellingProjectCreate>;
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
  const [genre, setGenre] = useState(initialData?.genre ?? '');
  const [targetAge, setTargetAge] = useState(initialData?.target_age ?? '');
  const [voiceProfileId, setVoiceProfileId] = useState(
    initialData?.voice_profile_id ?? '',
  );
  const [sfxEnabled, setSfxEnabled] = useState(
    initialData?.sfx_enabled ? 'true' : 'false',
  );

  const isEdit = !!initialData;

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      genre: genre.trim() || undefined,
      target_age: targetAge.trim() || undefined,
      voice_profile_id: voiceProfileId || null,
      sfx_enabled: sfxEnabled === 'true',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Story' : 'New Story'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the story settings.'
              : 'Create a new storytelling project with characters, paragraphs, and sound effects.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="story-title">Title</Label>
            <Input
              id="story-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., The Magic Forest"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="story-genre">Genre</Label>
              <Input
                id="story-genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="e.g., Fantasy, Mystery"
              />
            </div>
            <div>
              <Label htmlFor="story-age">Target Age</Label>
              <Input
                id="story-age"
                value={targetAge}
                onChange={(e) => setTargetAge(e.target.value)}
                placeholder="e.g., 3-6"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Narrator Voice</Label>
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
              <Label>Sound Effects</Label>
              <Select value={sfxEnabled} onValueChange={setSfxEnabled}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Enabled</SelectItem>
                  <SelectItem value="false">Disabled</SelectItem>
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
            {isEdit ? 'Save Changes' : 'Create Story'}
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
  onAdd: (data: StoryCharacterCreate) => void;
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
            <Label htmlFor="st-char-name">Character Name</Label>
            <Input
              id="st-char-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Wise Old Owl"
            />
          </div>
          <div>
            <Label htmlFor="st-char-desc">Description (optional)</Label>
            <Input
              id="st-char-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., A gentle forest guardian"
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

/* ─── Add Paragraph Dialog ──────────────────────────────────────────── */

function AddParagraphDialog({
  open,
  onOpenChange,
  characters,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  characters: StoryCharacter[];
  onAdd: (data: StoryParagraphCreate) => void;
}) {
  const [text, setText] = useState('');
  const [characterId, setCharacterId] = useState('');

  const handleSubmit = () => {
    if (!text.trim()) return;
    onAdd({
      text,
      character_id: characterId || null,
    });
    setText('');
    setCharacterId('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg glass-strong">
        <DialogHeader>
          <DialogTitle>Add Paragraph</DialogTitle>
          <DialogDescription>
            Add a narrative paragraph or dialogue line, optionally assigned to a character.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="para-text">Text</Label>
            <Textarea
              id="para-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter narration or dialogue…"
              rows={4}
            />
          </div>
          <div>
            <Label>Character (optional)</Label>
            <Select value={characterId} onValueChange={setCharacterId}>
              <SelectTrigger>
                <SelectValue placeholder="None (narrator)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None (narrator)</SelectItem>
                {characters.map((ch) => (
                  <SelectItem key={ch.id} value={ch.id}>
                    {ch.name}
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
            Add Paragraph
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
