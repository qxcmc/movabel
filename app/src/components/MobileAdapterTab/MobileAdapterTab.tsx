import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Smartphone,
  QrCode,
  RefreshCw,
  Download,
  Upload,
  AlertTriangle,
  Settings,
  Link,
  Monitor,
  Clock,
  Wifi,
  FileText,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
  MobileProject,
  MobileSyncStatus,
  QRCodeResponse,
  MobileConversionConfig,
} from '@/lib/api/types';

/* ─── Main Component ─────────────────────────────────────────────────── */

export function MobileAdapterTab() {
  const queryClient = useQueryClient();
  const [projectIdInput, setProjectIdInput] = useState('');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [exportResult, setExportResult] = useState<MobileProject | null>(null);
  const [importResult, setImportResult] = useState<MobileProject | null>(null);
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const isPlayerVisible = !!audioUrl;

  /* ── Queries ──────────────────────────────────────────────────── */

  const { data: syncData } = useQuery({
    queryKey: ['mobile-sync', activeProjectId],
    queryFn: () =>
      activeProjectId ? apiClient.getMobileSyncStatus(activeProjectId) : null,
    enabled: !!activeProjectId,
    refetchInterval: 10_000,
  });

  const { data: qrData } = useQuery({
    queryKey: ['mobile-qr', activeProjectId, qrDialogOpen],
    queryFn: () =>
      activeProjectId ? apiClient.generateQRCode(activeProjectId) : null,
    enabled: !!activeProjectId && qrDialogOpen,
  });

  /* ── Mutations ────────────────────────────────────────────────── */

  const exportProject = useMutation({
    mutationFn: (params: {
      projectId: string;
      projectType: string;
      sampleRate: number;
      compression: string;
      bitrateKbps: number;
    }) =>
      apiClient.exportMobileProject({
        project_id: params.projectId,
        project_type: params.projectType,
        include_audio: true,
        include_previews: true,
        sample_rate: params.sampleRate,
        compression: params.compression,
        bitrate_kbps: params.bitrateKbps,
      }),
    onSuccess: (data) => {
      setExportResult(data.project);
      setActiveProjectId(data.project.id);
      queryClient.invalidateQueries({ queryKey: ['mobile-sync'] });
      setExportDialogOpen(false);
    },
  });

  const importProject = useMutation({
    mutationFn: (project: MobileProject) =>
      apiClient.importMobileProject({
        mobile_project: project,
        destination_project_type: project.project_type,
        restore_high_quality: false,
      }),
    onSuccess: (data) => {
      setImportResult(data.project);
      setActiveProjectId(data.project.id);
      queryClient.invalidateQueries({ queryKey: ['mobile-sync'] });
      setImportDialogOpen(false);
    },
  });

  /* ── Derived ──────────────────────────────────────────────────── */

  const displayProject = exportResult ?? importResult;
  const syncStatus: MobileSyncStatus | null = syncData?.status ?? null;

  /* ── Lookup ───────────────────────────────────────────────────── */

  const handleLookup = () => {
    const id = projectIdInput.trim();
    if (id) {
      setActiveProjectId(id);
      setExportResult(null);
      setImportResult(null);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <h2 className="text-2xl font-bold">Mobile Adapter</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setExportDialogOpen(true)}>
            <Upload className="h-4 w-4 mr-1.5" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={() => setImportDialogOpen(true)}>
            <Download className="h-4 w-4 mr-1.5" />
            Import
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSettingsDialogOpen(true)}>
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-full min-h-0">
        {/* Left — Project Lookup */}
        <div
          className={cn(
            'lg:col-span-2 flex flex-col min-h-0',
            isPlayerVisible && BOTTOM_SAFE_AREA_PADDING,
          )}
        >
          {/* Quick lookup */}
          <div className="flex gap-2 mb-4 shrink-0">
            <Input
              value={projectIdInput}
              onChange={(e) => setProjectIdInput(e.target.value)}
              className="glass-input"
              placeholder="Enter project ID to check sync status…"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleLookup();
              }}
            />
            <Button variant="secondary" onClick={handleLookup} className="shrink-0">
              <Link className="h-4 w-4" />
            </Button>
          </div>

          {displayProject ? (
            <div className="flex-1 overflow-y-auto space-y-4">
              {/* Project summary card */}
              <div className="glass-card border rounded-lg p-4">
                <h3 className="font-semibold text-sm flex items-center gap-2 mb-2">
                  <Smartphone className="h-4 w-4 text-primary" />
                  {displayProject.name}
                </h3>
                {displayProject.description && (
                  <p className="text-xs text-muted-foreground mb-2">
                    {displayProject.description}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>Type: {displayProject.project_type}</span>
                  <span>{displayProject.scenes.length} scenes</span>
                  <span>{displayProject.voice_profiles.length} voices</span>
                  <span>{formatDuration(displayProject.total_duration_ms)}</span>
                  <span>{displayProject.sample_rate} Hz</span>
                </div>
              </div>

              {/* Sync status summary */}
              {syncStatus ? (
                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">Sync</span>
                    <SyncStatusBadge status={syncStatus.status} />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Pending: {syncStatus.pending_items}</span>
                    {syncStatus.has_conflicts && (
                      <span className="text-red-600 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Conflicts
                      </span>
                    )}
                  </div>
                </div>
              ) : activeProjectId ? (
                <div className="border rounded-lg p-3 text-sm text-muted-foreground">
                  <RefreshCw className="h-3.5 w-3.5 inline mr-1.5 animate-spin" />
                  Checking sync status…
                </div>
              ) : null}

              {/* Voice profiles list */}
              {displayProject.voice_profiles.length > 0 && (
                <div>
                  <h4 className="font-medium text-sm mb-2">
                    Voice Profiles ({displayProject.voice_profiles.length})
                  </h4>
                  <div className="space-y-1">
                    {displayProject.voice_profiles.map((vp) => (
                      <div
                        key={vp.profile_id}
                        className="flex justify-between items-center text-xs border rounded px-2.5 py-1.5"
                      >
                        <span className="truncate">{vp.name}</span>
                        <span className="text-muted-foreground shrink-0 ml-2">
                          {vp.engine} · {vp.language}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-muted rounded-md">
              <Monitor className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground text-center mb-4">
                Export a project or enter a project ID<br />to check sync status.
              </p>
              <div className="flex gap-2">
                <Button onClick={() => setExportDialogOpen(true)} variant="outline" size="sm">
                  <Upload className="h-3.5 w-3.5 mr-1" />
                  Export
                </Button>
                <Button onClick={() => setImportDialogOpen(true)} variant="outline" size="sm">
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Import
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right — Sync Detail & QR */}
        <div
          className={cn(
            'lg:col-span-3 flex flex-col min-h-0 overflow-y-auto',
            isPlayerVisible && BOTTOM_SAFE_AREA_PADDING,
          )}
        >
          {syncStatus ? (
            <div className="space-y-6">
              {/* Sync details */}
              <div>
                <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                  <Link className="h-4 w-4" />
                  Sync Details
                </h4>
                <div className="glass-card border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Status</span>
                    <SyncStatusBadge status={syncStatus.status} />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Desktop version</span>
                    <span>v{syncStatus.desktop_version}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Mobile version</span>
                    <span>v{syncStatus.mobile_version}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Pending changes</span>
                    <span>{syncStatus.pending_items}</span>
                  </div>
                  {syncStatus.last_synced_at && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last synced</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(syncStatus.last_synced_at).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {syncStatus.has_conflicts && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded text-sm text-red-700 dark:text-red-400">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      Sync conflicts detected. Please resolve manually.
                    </div>
                  )}
                  {syncStatus.error_message && (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      {syncStatus.error_message}
                    </div>
                  )}
                </div>
              </div>

              {/* QR Code */}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setQrDialogOpen(true)}
              >
                <QrCode className="h-4 w-4 mr-2" />
                Generate QR Code for Mobile Access
              </Button>

              {/* Scenes list */}
              {displayProject && displayProject.scenes.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm mb-2">
                    Scenes ({displayProject.scenes.length})
                  </h4>
                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {displayProject.scenes.slice(0, 20).map((scene) => (
                      <div
                        key={scene.id}
                        className="flex items-center gap-2 text-sm border rounded px-3 py-2 glass"
                      >
                        <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="text-xs text-muted-foreground shrink-0">
                          #{scene.order}
                        </span>
                        <span className="truncate">{scene.text || '(empty)'}</span>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {formatDuration(scene.duration_ms)}
                        </span>
                      </div>
                    ))}
                    {displayProject.scenes.length > 20 && (
                      <p className="text-xs text-muted-foreground italic px-1">
                        …and {displayProject.scenes.length - 20} more
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-muted rounded-md h-full">
              <Smartphone className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-center">
                Export or import a project to view<br />sync details and generate QR codes.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* QR Code Dialog */}
      <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
        <DialogContent className="max-w-sm glass-strong">
          <DialogHeader>
            <DialogTitle>Mobile Access QR Code</DialogTitle>
            <DialogDescription>
              Scan this code with the Movabel mobile app to access the project.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-4">
            {qrData?.qr_data_url ? (
              <>
                <img
                  src={qrData.qr_data_url}
                  alt="QR Code"
                  className="w-48 h-48 rounded-lg border"
                />
                <p className="mt-4 text-sm text-muted-foreground">
                  Session code:{' '}
                  <code className="bg-muted px-2 py-0.5 rounded font-mono text-base">
                    {qrData.session_code}
                  </code>
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Expires:{' '}
                  {new Date(qrData.expire_at).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mt-3 break-all text-center">
                  URL: {qrData.access_url}
                </p>
              </>
            ) : (
              <div className="flex items-center justify-center w-48 h-48 border rounded-lg">
                <RefreshCw className="h-8 w-8 text-muted-foreground animate-spin" />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <ExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        onExport={(params) => exportProject.mutate(params)}
        isExporting={exportProject.isPending}
      />

      {/* Import Dialog */}
      <ImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        onImport={(project) => importProject.mutate(project)}
        isImporting={importProject.isPending}
      />

      {/* Settings Dialog */}
      <SettingsDialog
        open={settingsDialogOpen}
        onOpenChange={setSettingsDialogOpen}
      />
    </div>
  );
}

/* ─── Sync Status Badge ──────────────────────────────────────────────── */

function SyncStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; icon: React.ReactNode; className: string }> = {
    idle: {
      label: 'Idle',
      icon: <Wifi className="h-3.5 w-3.5" />,
      className: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400',
    },
    syncing: {
      label: 'Syncing',
      icon: <RefreshCw className="h-3.5 w-3.5 animate-spin" />,
      className: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400',
    },
    conflict: {
      label: 'Conflict',
      icon: <AlertTriangle className="h-3.5 w-3.5" />,
      className: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
    },
    error: {
      label: 'Error',
      icon: <AlertTriangle className="h-3.5 w-3.5" />,
      className: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
    },
  };

  const c = config[status] ?? {
    label: status,
    icon: null,
    className: 'bg-muted text-muted-foreground',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
        c.className,
      )}
    >
      {c.icon}
      {c.label}
    </span>
  );
}

/* ─── Export Dialog ──────────────────────────────────────────────────── */

function ExportDialog({
  open,
  onOpenChange,
  onExport,
  isExporting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (params: {
    projectId: string;
    projectType: string;
    sampleRate: number;
    compression: string;
    bitrateKbps: number;
  }) => void;
  isExporting: boolean;
}) {
  const [projectId, setProjectId] = useState('');
  const [projectType, setProjectType] = useState('documentary');
  const [sampleRate, setSampleRate] = useState('16000');
  const [compression, setCompression] = useState('aac');
  const [bitrateKbps, setBitrateKbps] = useState('64');

  const handleSubmit = () => {
    if (!projectId.trim()) return;
    onExport({
      projectId: projectId.trim(),
      projectType,
      sampleRate: Number(sampleRate),
      compression,
      bitrateKbps: Number(bitrateKbps),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md glass-strong">
        <DialogHeader>
          <DialogTitle>Export to Mobile</DialogTitle>
          <DialogDescription>
            Convert a desktop project to lightweight mobile format.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="export-project-id">Project ID</Label>
            <Input
              id="export-project-id"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              placeholder="Enter desktop project ID"
            />
          </div>
          <div>
            <Label>Project Type</Label>
            <Select value={projectType} onValueChange={setProjectType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="documentary">Documentary</SelectItem>
                <SelectItem value="audiobook">Audiobook</SelectItem>
                <SelectItem value="podcast">Podcast</SelectItem>
                <SelectItem value="storytelling">Storytelling</SelectItem>
                <SelectItem value="commercial">Commercial</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Sample Rate</Label>
              <Select value={sampleRate} onValueChange={setSampleRate}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="8000">8 kHz</SelectItem>
                  <SelectItem value="16000">16 kHz</SelectItem>
                  <SelectItem value="22050">22.05 kHz</SelectItem>
                  <SelectItem value="44100">44.1 kHz</SelectItem>
                  <SelectItem value="48000">48 kHz</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Compression</Label>
              <Select value={compression} onValueChange={setCompression}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aac">AAC</SelectItem>
                  <SelectItem value="mp3">MP3</SelectItem>
                  <SelectItem value="opus">Opus</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="export-bitrate">Bitrate (kbps)</Label>
            <Input
              id="export-bitrate"
              type="number"
              min={16}
              max={320}
              value={bitrateKbps}
              onChange={(e) => setBitrateKbps(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!projectId.trim() || isExporting}>
            <Upload className="h-4 w-4 mr-1.5" />
            {isExporting ? 'Exporting…' : 'Export'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Import Dialog ──────────────────────────────────────────────────── */

function ImportDialog({
  open,
  onOpenChange,
  onImport,
  isImporting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (project: MobileProject) => void;
  isImporting: boolean;
}) {
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed.id || !parsed.name) {
        setError('Invalid project: missing id or name');
        return;
      }
      onImport(parsed as MobileProject);
    } catch {
      setError('Invalid JSON');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Import from Mobile</DialogTitle>
          <DialogDescription>
            Paste the mobile project JSON to import into the desktop app.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="import-json">Project JSON</Label>
            <textarea
              id="import-json"
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                setError('');
              }}
              placeholder='{"id": "...", "name": "...", "project_type": "documentary", ...}'
              rows={8}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm font-mono"
            />
            {error && (
              <p className="text-sm text-red-600 mt-1">{error}</p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!jsonText.trim() || isImporting}>
            <Download className="h-4 w-4 mr-1.5" />
            {isImporting ? 'Importing…' : 'Import'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Settings Dialog ────────────────────────────────────────────────── */

function SettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: audioCfg } = useQuery({
    queryKey: ['mobile-audio-config'],
    queryFn: () => apiClient.getMobileAudioConfig(16000),
    enabled: open,
  });

  const { data: quantCfg } = useQuery({
    queryKey: ['mobile-quant-config'],
    queryFn: () => apiClient.getMobileQuantConfig(),
    enabled: open,
  });

  const audioConfig: MobileConversionConfig | null = audioCfg?.config ?? null;
  const quantConfig: MobileConversionConfig | null = quantCfg?.config ?? null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md glass-strong">
        <DialogHeader>
          <DialogTitle>Mobile Adapter Settings</DialogTitle>
          <DialogDescription>
            Current conversion and optimization configurations.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {audioConfig && (
            <div className="border rounded-lg p-4 space-y-2">
              <h4 className="font-medium text-sm">Audio Downsampling</h4>
              <div className="grid grid-cols-2 gap-y-1 text-sm">
                <span className="text-muted-foreground">Sample Rate</span>
                <span>{audioConfig.sample_rate} Hz</span>
                <span className="text-muted-foreground">Bit Depth</span>
                <span>{audioConfig.bit_depth} bit</span>
                <span className="text-muted-foreground">Channels</span>
                <span>{audioConfig.channels}</span>
                <span className="text-muted-foreground">Codec</span>
                <span>{audioConfig.audio_codec}</span>
                <span className="text-muted-foreground">Bitrate</span>
                <span>{audioConfig.bitrate_kbps} kbps</span>
              </div>
            </div>
          )}

          {quantConfig && (
            <div className="border rounded-lg p-4 space-y-2">
              <h4 className="font-medium text-sm">Model Quantization</h4>
              <div className="grid grid-cols-2 gap-y-1 text-sm">
                <span className="text-muted-foreground">Max Scenes</span>
                <span>{quantConfig.max_scene_count}</span>
                <span className="text-muted-foreground">Include Text</span>
                <span>{quantConfig.include_text ? 'Yes' : 'No'}</span>
                <span className="text-muted-foreground">Include Ref Audio</span>
                <span>{quantConfig.include_reference_audio ? 'Yes' : 'No'}</span>
                <span className="text-muted-foreground">Strip Metadata</span>
                <span>{quantConfig.strip_metadata ? 'Yes' : 'No'}</span>
              </div>
            </div>
          )}

          {!audioConfig && !quantConfig && (
            <div className="py-8 text-center text-muted-foreground">
              Loading configuration…
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Helpers ──────────────────────────────────────────────────────── */

function formatDuration(ms: number): string {
  if (ms <= 0) return '0:00';
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
