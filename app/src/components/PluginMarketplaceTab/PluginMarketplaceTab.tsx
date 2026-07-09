import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Puzzle,
  Search,
  Download,
  Trash2,
  Star,
  PackageOpen,
  ToggleLeft,
  ToggleRight,
  Tag,
  User,
  ChevronRight,
  RefreshCw,
  Shield,
  Layers,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { apiClient } from '@/lib/api/client';
import { BOTTOM_SAFE_AREA_PADDING } from '@/lib/constants/ui';
import { cn } from '@/lib/utils/cn';
import { usePlayerStore } from '@/stores/playerStore';
import type {
  PluginInfo,
  PluginCategory,
  PluginReview,
} from '@/lib/api/types';

/* ─── Category label map ────────────────────────────────────────────── */

const CATEGORY_LABELS: Record<string, string> = {
  tts_engine: 'TTS Engine',
  voice_profile: 'Voice Profile',
  audio_effect: 'Audio Effect',
  workflow_template: 'Workflow',
  sfx_pack: 'SFX Pack',
  live2d_model: 'Live2D',
  music_style: 'Music Style',
};

/* ─── Main Component ─────────────────────────────────────────────────── */

export function PluginMarketplaceTab() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'installed'>('all');
  const [sortBy, setSortBy] = useState<string>('popularity');
  const [selectedPluginId, setSelectedPluginId] = useState<string | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const isPlayerVisible = !!audioUrl;

  /* ── Queries ──────────────────────────────────────────────────── */

  const { data: pluginData, isLoading } = useQuery({
    queryKey: ['plugins', viewMode, searchQuery, selectedCategory, sortBy],
    queryFn: () => {
      if (viewMode === 'installed') {
        return apiClient.listInstalledPlugins();
      }
      if (searchQuery.trim()) {
        return apiClient.searchPlugins({
          query: searchQuery.trim(),
          category: selectedCategory,
          sort_by: sortBy,
        });
      }
      return apiClient.browsePlugins({
        category: selectedCategory,
        sort_by: sortBy,
      });
    },
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['plugin-categories'],
    queryFn: () => apiClient.listPluginCategories(),
  });

  const { data: detailData } = useQuery({
    queryKey: ['plugin-detail', selectedPluginId],
    queryFn: () =>
      selectedPluginId ? apiClient.getPlugin(selectedPluginId) : null,
    enabled: !!selectedPluginId,
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['plugin-reviews', selectedPluginId],
    queryFn: () =>
      selectedPluginId ? apiClient.getPluginReviews(selectedPluginId) : null,
    enabled: !!selectedPluginId && detailDialogOpen,
  });

  const { data: updatesData } = useQuery({
    queryKey: ['plugin-updates'],
    queryFn: () => apiClient.checkPluginUpdates(),
    enabled: viewMode === 'installed',
  });

  /* ── Mutations ────────────────────────────────────────────────── */

  const installPlugin = useMutation({
    mutationFn: (pluginId: string) =>
      apiClient.installPlugin({ plugin_id: pluginId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plugins'] });
      queryClient.invalidateQueries({ queryKey: ['plugin-detail'] });
      queryClient.invalidateQueries({ queryKey: ['plugin-updates'] });
    },
  });

  const uninstallPlugin = useMutation({
    mutationFn: (pluginId: string) => apiClient.uninstallPlugin(pluginId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plugins'] });
      queryClient.invalidateQueries({ queryKey: ['plugin-detail'] });
      queryClient.invalidateQueries({ queryKey: ['plugin-updates'] });
    },
  });

  const togglePlugin = useMutation({
    mutationFn: (pluginId: string) => apiClient.togglePlugin(pluginId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plugins'] });
      queryClient.invalidateQueries({ queryKey: ['plugin-detail'] });
    },
  });

  /* ── Derived state ────────────────────────────────────────────── */

  const plugins: PluginInfo[] = pluginData?.plugins ?? [];
  const categories: PluginCategory[] = categoriesData?.categories ?? [];
  const selectedPlugin = detailData?.plugin ?? null;
  const reviews: PluginReview[] = reviewsData?.reviews ?? [];
  const hasUpdates = (updatesData?.updates?.length ?? 0) > 0;

  /* ── Loading ──────────────────────────────────────────────────── */

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading plugin marketplace…</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <h2 className="text-2xl font-bold">Plugin Marketplace</h2>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('all')}
          >
            <Layers className="h-4 w-4 mr-1.5" />
            Browse
          </Button>
          <Button
            variant={viewMode === 'installed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setViewMode('installed');
              setSearchQuery('');
              setSelectedCategory(null);
            }}
          >
            <PackageOpen className="h-4 w-4 mr-1.5" />
            Installed
            {hasUpdates && (
              <span className="ml-1.5 h-2 w-2 rounded-full bg-orange-400 inline-block" />
            )}
          </Button>
        </div>
      </div>

      {/* Search + Sort bar */}
      {viewMode === 'all' && (
        <div className="flex gap-3 mb-4 shrink-0">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plugins by name, description, or tags…"
              className="pl-10 glass-input"
            />
          </div>
          <select
            className="h-10 rounded-md border bg-background px-3 text-sm glass-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="popularity">Popular</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest</option>
            <option value="name">Name</option>
          </select>
        </div>
      )}

      {/* Category filter tabs */}
      {viewMode === 'all' && categories.length > 0 && (
        <div className="flex gap-1.5 mb-4 overflow-x-auto shrink-0 pb-1">
          <Badge
            variant={selectedCategory === null ? 'default' : 'outline'}
            className="cursor-pointer shrink-0"
            onClick={() => setSelectedCategory(null)}
          >
            All
          </Badge>
          {categories.map((cat) => (
            <Badge
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'outline'}
              className="cursor-pointer shrink-0"
              onClick={() =>
                setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
              }
            >
              {cat.name ?? CATEGORY_LABELS[cat.id] ?? cat.id}
              <span className="ml-1 text-xs opacity-60">({cat.plugin_count})</span>
            </Badge>
          ))}
        </div>
      )}

      {/* Updates banner */}
      {viewMode === 'installed' && hasUpdates && (
        <div className="mb-4 p-3 border border-orange-200 bg-orange-50 dark:bg-orange-950/20 dark:border-orange-800 rounded-lg text-sm shrink-0">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-orange-600" />
            <span>
              {updatesData!.updates.length} update{updatesData!.updates.length > 1 ? 's' : ''}{' '}
              available
            </span>
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pb-6">
        {plugins.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-16 border-2 border-dashed border-muted rounded-md">
            <Puzzle className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {viewMode === 'installed'
                ? 'No plugins installed yet. Browse the marketplace to get started.'
                : 'No plugins found matching your criteria.'}
            </p>
          </div>
        ) : (
          plugins.map((plugin) => (
            <PluginCard
              key={plugin.id}
              plugin={plugin}
              isInstalled={plugin.installed}
              isEnabled={plugin.enabled}
              onInstall={() => installPlugin.mutate(plugin.id)}
              onUninstall={() => {
                if (confirm(`Uninstall "${plugin.name}"?`)) {
                  uninstallPlugin.mutate(plugin.id);
                }
              }}
              onToggle={() => togglePlugin.mutate(plugin.id)}
              onViewDetail={() => {
                setSelectedPluginId(plugin.id);
                setDetailDialogOpen(true);
              }}
              installing={installPlugin.isPending}
            />
          ))
        )}
      </div>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-xl max-h-[80vh] overflow-y-auto">
          {selectedPlugin ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Puzzle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <span>{selectedPlugin.name}</span>
                    <span className="text-sm font-normal text-muted-foreground ml-2">
                      v{selectedPlugin.version}
                    </span>
                  </div>
                </DialogTitle>
                <DialogDescription className="pt-2">
                  {selectedPlugin.description}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Meta grid */}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Author:</span>{' '}
                    {selectedPlugin.author || 'Unknown'}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Category:</span>{' '}
                    {CATEGORY_LABELS[selectedPlugin.category] ?? selectedPlugin.category}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Rating:</span>{' '}
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                      {selectedPlugin.rating.toFixed(1)} ({selectedPlugin.rating_count})
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Installs:</span>{' '}
                    {selectedPlugin.installs.toLocaleString()}
                  </div>
                  {selectedPlugin.size_bytes > 0 && (
                    <div>
                      <span className="text-muted-foreground">Size:</span>{' '}
                      {formatSize(selectedPlugin.size_bytes)}
                    </div>
                  )}
                  {selectedPlugin.installed && (
                    <div>
                      <span className="text-muted-foreground">Status:</span>{' '}
                      <span
                        className={
                          selectedPlugin.enabled ? 'text-green-600' : 'text-muted-foreground'
                        }
                      >
                        {selectedPlugin.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {selectedPlugin.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPlugin.tags.map((t) => (
                      <Badge key={t} variant="secondary" className="text-xs">
                        <Tag className="h-3 w-3 mr-1" />
                        {t}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Manifest */}
                {selectedPlugin.manifest && (
                  <div className="border rounded-lg p-3 space-y-1 text-sm">
                    <div className="flex items-center gap-1.5 font-medium text-muted-foreground mb-2">
                      <Shield className="h-3.5 w-3.5" />
                      Permissions
                    </div>
                    {selectedPlugin.manifest.permissions.length > 0 ? (
                      selectedPlugin.manifest.permissions.map((p) => (
                        <div key={p.name} className="flex justify-between items-center">
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                            {p.name}
                          </code>
                          <span className="text-xs text-muted-foreground">{p.description}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        No special permissions required
                      </span>
                    )}
                  </div>
                )}

                {/* Reviews */}
                {reviews.length > 0 && (
                  <div>
                    <h4 className="font-medium text-sm mb-2">
                      Reviews ({reviewsData?.total ?? 0}) —{' '}
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                        {reviewsData?.average_rating?.toFixed(1) ?? '-'}
                      </span>
                    </h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {reviews.slice(0, 5).map((r) => (
                        <div key={r.id} className="border rounded p-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-xs flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {r.user_name}
                            </span>
                            <span className="flex items-center gap-0.5 text-xs">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={cn(
                                    'h-3 w-3',
                                    i < r.rating
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-muted-foreground/30',
                                  )}
                                />
                              ))}
                            </span>
                          </div>
                          {r.title && (
                            <p className="font-medium text-xs mt-1">{r.title}</p>
                          )}
                          {r.body && (
                            <p className="text-xs text-muted-foreground mt-0.5">{r.body}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter className="gap-2">
                {selectedPlugin.installed ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => togglePlugin.mutate(selectedPlugin.id)}
                    >
                      {selectedPlugin.enabled ? (
                        <>
                          <ToggleLeft className="h-4 w-4 mr-1.5" />
                          Disable
                        </>
                      ) : (
                        <>
                          <ToggleRight className="h-4 w-4 mr-1.5" />
                          Enable
                        </>
                      )}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (confirm(`Uninstall "${selectedPlugin.name}"?`)) {
                          uninstallPlugin.mutate(selectedPlugin.id);
                          setDetailDialogOpen(false);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-1.5" />
                      Uninstall
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => installPlugin.mutate(selectedPlugin.id)}
                    disabled={installPlugin.isPending}
                  >
                    <Download className="h-4 w-4 mr-1.5" />
                    {installPlugin.isPending ? 'Installing…' : 'Install'}
                  </Button>
                )}
              </DialogFooter>
            </>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              Loading plugin details…
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─── Plugin Card ────────────────────────────────────────────────────── */

function PluginCard({
  plugin,
  isInstalled,
  isEnabled,
  onInstall,
  onUninstall,
  onToggle,
  onViewDetail,
  installing,
}: {
  plugin: PluginInfo;
  isInstalled: boolean;
  isEnabled: boolean;
  onInstall: () => void;
  onUninstall: () => void;
  onToggle: () => void;
  onViewDetail: () => void;
  installing: boolean;
}) {
  return (
    <div
      className={cn(
        'glass-card border rounded-lg p-4 hover:border-primary/30 transition-colors cursor-pointer flex flex-col',
        isInstalled && !isEnabled && 'opacity-60',
      )}
      onClick={onViewDetail}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <Puzzle className="h-4.5 w-4.5 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-sm truncate">{plugin.name}</h3>
            <p className="text-xs text-muted-foreground">{plugin.author || 'Unknown'}</p>
          </div>
        </div>
        {isInstalled ? (
          <Badge
            variant={isEnabled ? 'default' : 'secondary'}
            className="shrink-0 text-xs"
          >
            {isEnabled ? 'Installed' : 'Disabled'}
          </Badge>
        ) : (
          <Badge variant="outline" className="shrink-0 text-xs">
            v{plugin.version}
          </Badge>
        )}
      </div>

      {/* Description */}
      <p className="text-xs text-muted-foreground line-clamp-2 mb-3 flex-1">
        {plugin.description || 'No description'}
      </p>

      {/* Meta row */}
      <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
        <span className="flex items-center gap-1">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          {plugin.rating.toFixed(1)}{' '}
          <span className="opacity-60">({plugin.rating_count})</span>
        </span>
        <span>{plugin.installs.toLocaleString()} installs</span>
      </div>

      {/* Actions */}
      <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
        {isInstalled ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 h-8 text-xs"
              onClick={onToggle}
            >
              {isEnabled ? (
                <>
                  <ToggleLeft className="h-3.5 w-3.5 mr-1" />
                  Disable
                </>
              ) : (
                <>
                  <ToggleRight className="h-3.5 w-3.5 mr-1" />
                  Enable
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-destructive hover:text-destructive"
              onClick={onUninstall}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Remove
            </Button>
          </>
        ) : (
          <Button
            size="sm"
            className="flex-1 h-8 text-xs"
            onClick={onInstall}
            disabled={installing}
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            {installing ? 'Installing…' : 'Install'}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={onViewDetail}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

/* ─── Helpers ──────────────────────────────────────────────────────── */

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
