import type { LanguageCode } from '@/lib/constants/languages';
import { useServerStore } from '@/stores/serverStore';
import type {
  ActiveTasksResponse,
  ApplyEffectsRequest,
  AudiobookChapterCreate,
  AudiobookChapterUpdate,
  AudiobookCharacterCreate,
  AudiobookCharacterUpdate,
  AudiobookProjectCreate,
  AudiobookProjectResponse,
  AudiobookProjectUpdate,
  AudiobookProjectsListResponse,
  AvailableEffectsResponse,
  CommercialProjectCreate,
  CommercialProjectResponse,
  CommercialProjectUpdate,
  CommercialProjectsListResponse,
  CommercialSegmentCreate,
  CommercialSegmentUpdate,
  CudaStatus,
  DocumentaryProjectCreate,
  DocumentaryProjectResponse,
  DocumentaryProjectUpdate,
  DocumentaryProjectsListResponse,
  DocumentarySceneCreate,
  DocumentarySceneUpdate,
  EffectConfig,
  EffectPresetCreate,
  EffectPresetResponse,
  EmotionPresetsListResponse,
  GenerationRequest,
  GenerationResponse,
  GenerationVersionResponse,
  HealthResponse,
  HistoryListResponse,
  HistoryQuery,
  HistoryResponse,
  ModelDownloadRequest,
  ModelStatusListResponse,
  MusicGenerateRequest,
  MusicProjectCreate,
  MusicProjectResponse,
  MusicProjectUpdate,
  MusicProjectsListResponse,
  MusicStyleListResponse,
  MusicTaskStatus,
  PodcastProjectCreate,
  PodcastProjectResponse,
  PodcastProjectUpdate,
  PodcastProjectsListResponse,
  PodcastTurnCreate,
  PodcastTurnUpdate,
  PresetVoice,
  PersonalityTextResponse,
  ProfileSampleResponse,
  StoryCreate,
  StoryDetailResponse,
  StoryItemBatchUpdate,
  StoryItemCreate,
  StoryItemDetail,
  StoryItemMove,
  StoryItemReorder,
  StoryItemSplit,
  StoryItemTrim,
  StoryItemVersionUpdate,
  StoryItemVolumeUpdate,
  StoryResponse,
  StorytellingProjectCreate,
  StorytellingProjectResponse,
  StorytellingProjectUpdate,
  StorytellingProjectsListResponse,
  StoryCharacterCreate,
  StoryCharacterUpdate,
  StoryParagraphCreate,
  StoryParagraphUpdate,
  TranscriptionResponse,
  VoiceProfileCreate,
  VoiceProfileResponse,
  WhisperModelSize,
  CaptureListResponse,
  CaptureResponse,
  CaptureCreateResponse,
  CaptureReadinessResponse,
  CaptureRefineRequest,
  CaptureRetranscribeRequest,
  CaptureSettings,
  CaptureSettingsUpdate,
  CaptureSource,
  GenerationSettings,
  GenerationSettingsUpdate,
  MCPClientBinding,
  MCPClientBindingListResponse,
  MCPClientBindingUpsert,
  PluginListResponse,
  PluginCategoriesResponse,
  PluginReviewsResponse,
  PluginUpdatesResponse,
  MobileProjectResponse,
  MobileSyncStatusResponse,
  MobileProjectsListResponse,
} from './types';
import type {
  PluginInstallRequest,
  PluginRateRequest,
  PluginInfo,
  PluginReview,
  ExportMobileRequest,
  ImportMobileRequest,
  QRCodeResponse,
  MobileConversionConfig,
} from './types';

function formatErrorDetail(detail: unknown, fallback: string): string {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((e: Record<string, unknown>) => e.msg || e.message || JSON.stringify(e))
      .join('; ');
  }
  if (detail && typeof detail === 'object') {
    const obj = detail as Record<string, unknown>;
    if (typeof obj.message === 'string') return obj.message;
    return JSON.stringify(detail);
  }
  return fallback;
}

class ApiClient {
  private getBaseUrl(): string {
    const serverUrl = useServerStore.getState().serverUrl;
    return serverUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.getBaseUrl()}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.json();
  }

  // Health
  async getHealth(): Promise<HealthResponse> {
    return this.request<HealthResponse>('/health');
  }

  // Profiles
  async createProfile(data: VoiceProfileCreate): Promise<VoiceProfileResponse> {
    return this.request<VoiceProfileResponse>('/profiles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async listProfiles(): Promise<VoiceProfileResponse[]> {
    return this.request<VoiceProfileResponse[]>('/profiles');
  }

  async getProfile(profileId: string): Promise<VoiceProfileResponse> {
    return this.request<VoiceProfileResponse>(`/profiles/${profileId}`);
  }

  async listPresetVoices(engine: string): Promise<{ engine: string; voices: PresetVoice[] }> {
    return this.request<{ engine: string; voices: PresetVoice[] }>(`/profiles/presets/${engine}`);
  }

  async updateProfile(profileId: string, data: VoiceProfileCreate): Promise<VoiceProfileResponse> {
    return this.request<VoiceProfileResponse>(`/profiles/${profileId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProfile(profileId: string): Promise<void> {
    await this.request<void>(`/profiles/${profileId}`, {
      method: 'DELETE',
    });
  }

  // ── Personality-driven text generation ─────────────────────────────
  // Compose produces a fresh in-character utterance the UI drops into
  // the generate textarea. Rewrite now happens server-side inside
  // `/generate` when `personality: true` is passed in the request body.

  async composeWithPersonality(profileId: string): Promise<PersonalityTextResponse> {
    return this.request<PersonalityTextResponse>(`/profiles/${profileId}/compose`, {
      method: 'POST',
    });
  }

  async addProfileSample(
    profileId: string,
    file: File,
    referenceText: string,
  ): Promise<ProfileSampleResponse> {
    const url = `${this.getBaseUrl()}/profiles/${profileId}/samples`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('reference_text', referenceText);

    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.json();
  }

  async listProfileSamples(profileId: string): Promise<ProfileSampleResponse[]> {
    return this.request<ProfileSampleResponse[]>(`/profiles/${profileId}/samples`);
  }

  async deleteProfileSample(sampleId: string): Promise<void> {
    await this.request<void>(`/profiles/samples/${sampleId}`, {
      method: 'DELETE',
    });
  }

  async updateProfileSample(
    sampleId: string,
    referenceText: string,
  ): Promise<ProfileSampleResponse> {
    return this.request<ProfileSampleResponse>(`/profiles/samples/${sampleId}`, {
      method: 'PUT',
      body: JSON.stringify({ reference_text: referenceText }),
    });
  }

  async exportProfile(profileId: string): Promise<Blob> {
    const url = `${this.getBaseUrl()}/profiles/${profileId}/export`;
    const response = await fetch(url);

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.blob();
  }

  async importProfile(file: File): Promise<VoiceProfileResponse> {
    const url = `${this.getBaseUrl()}/profiles/import`;
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.json();
  }

  async uploadAvatar(profileId: string, file: File): Promise<VoiceProfileResponse> {
    const url = `${this.getBaseUrl()}/profiles/${profileId}/avatar`;
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.json();
  }

  async deleteAvatar(profileId: string): Promise<void> {
    await this.request<void>(`/profiles/${profileId}/avatar`, {
      method: 'DELETE',
    });
  }

  // Generation
  async generateSpeech(data: GenerationRequest): Promise<GenerationResponse> {
    return this.request<GenerationResponse>('/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async retryGeneration(generationId: string): Promise<GenerationResponse> {
    return this.request<GenerationResponse>(`/generate/${generationId}/retry`, {
      method: 'POST',
    });
  }

  async cancelGeneration(generationId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/generate/${generationId}/cancel`, {
      method: 'POST',
    });
  }

  async regenerateGeneration(generationId: string): Promise<GenerationResponse> {
    return this.request<GenerationResponse>(`/generate/${generationId}/regenerate`, {
      method: 'POST',
    });
  }

  async importAudio(file: File): Promise<GenerationResponse> {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${this.getBaseUrl()}/generate/import`, {
      method: 'POST',
      body: form,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => res.statusText);
      throw new Error(detail || `HTTP ${res.status}`);
    }
    return res.json();
  }

  async toggleFavorite(generationId: string): Promise<{ is_favorited: boolean }> {
    return this.request<{ is_favorited: boolean }>(`/history/${generationId}/favorite`, {
      method: 'POST',
    });
  }

  // History
  async listHistory(query?: HistoryQuery): Promise<HistoryListResponse> {
    const params = new URLSearchParams();
    if (query?.profile_id) params.append('profile_id', query.profile_id);
    if (query?.search) params.append('search', query.search);
    if (query?.limit) params.append('limit', query.limit.toString());
    if (query?.offset) params.append('offset', query.offset.toString());

    const queryString = params.toString();
    const endpoint = queryString ? `/history?${queryString}` : '/history';

    return this.request<HistoryListResponse>(endpoint);
  }

  async getGeneration(generationId: string): Promise<HistoryResponse> {
    return this.request<HistoryResponse>(`/history/${generationId}`);
  }

  async deleteGeneration(generationId: string): Promise<void> {
    await this.request<void>(`/history/${generationId}`, {
      method: 'DELETE',
    });
  }

  async clearFailedGenerations(): Promise<{ deleted: number }> {
    return this.request<{ deleted: number }>(`/history/failed`, {
      method: 'DELETE',
    });
  }

  async exportGeneration(generationId: string): Promise<Blob> {
    const url = `${this.getBaseUrl()}/history/${generationId}/export`;
    const response = await fetch(url);

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.blob();
  }

  async exportGenerationAudio(generationId: string): Promise<Blob> {
    const url = `${this.getBaseUrl()}/history/${generationId}/export-audio`;
    const response = await fetch(url);

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.blob();
  }

  async importGeneration(file: File): Promise<{
    id: string;
    profile_id: string;
    profile_name: string;
    text: string;
    message: string;
  }> {
    const url = `${this.getBaseUrl()}/history/import`;
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.json();
  }

  // Generation status SSE
  getGenerationStatusUrl(generationId: string): string {
    return `${this.getBaseUrl()}/generate/${generationId}/status`;
  }

  // Audio
  getAudioUrl(audioId: string): string {
    return `${this.getBaseUrl()}/audio/${audioId}`;
  }

  getSampleUrl(sampleId: string): string {
    return `${this.getBaseUrl()}/samples/${sampleId}`;
  }

  // Transcription
  async transcribeAudio(
    file: File,
    language?: LanguageCode,
    model?: WhisperModelSize,
  ): Promise<TranscriptionResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (language) {
      formData.append('language', language);
    }
    if (model) {
      formData.append('model', model);
    }

    const url = `${this.getBaseUrl()}/transcribe`;
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.json();
  }

  // Captures
  async listCaptures(limit = 50, offset = 0): Promise<CaptureListResponse> {
    return this.request<CaptureListResponse>(
      `/captures?limit=${limit}&offset=${offset}`,
    );
  }

  async getCapture(captureId: string): Promise<CaptureResponse> {
    return this.request<CaptureResponse>(`/captures/${captureId}`);
  }

  async createCapture(
    file: File,
    options?: {
      source?: CaptureSource;
      language?: LanguageCode;
      sttModel?: WhisperModelSize;
    },
  ): Promise<CaptureCreateResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('source', options?.source ?? 'file');
    if (options?.language) formData.append('language', options.language);
    if (options?.sttModel) formData.append('stt_model', options.sttModel);

    const url = `${this.getBaseUrl()}/captures`;
    const response = await fetch(url, { method: 'POST', body: formData });
    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }
    return response.json();
  }

  async deleteCapture(captureId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/captures/${captureId}`, {
      method: 'DELETE',
    });
  }

  async refineCapture(
    captureId: string,
    body: CaptureRefineRequest,
  ): Promise<CaptureResponse> {
    return this.request<CaptureResponse>(`/captures/${captureId}/refine`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async retranscribeCapture(
    captureId: string,
    body: CaptureRetranscribeRequest,
  ): Promise<CaptureResponse> {
    return this.request<CaptureResponse>(`/captures/${captureId}/retranscribe`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  getCaptureAudioUrl(captureId: string): string {
    return `${this.getBaseUrl()}/captures/${captureId}/audio`;
  }

  // Settings
  async getCaptureSettings(): Promise<CaptureSettings> {
    return this.request<CaptureSettings>('/settings/captures');
  }

  async getCaptureReadiness(): Promise<CaptureReadinessResponse> {
    return this.request<CaptureReadinessResponse>('/capture/readiness');
  }

  async updateCaptureSettings(patch: CaptureSettingsUpdate): Promise<CaptureSettings> {
    return this.request<CaptureSettings>('/settings/captures', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
  }

  async getGenerationSettings(): Promise<GenerationSettings> {
    return this.request<GenerationSettings>('/settings/generation');
  }

  async updateGenerationSettings(
    patch: GenerationSettingsUpdate,
  ): Promise<GenerationSettings> {
    return this.request<GenerationSettings>('/settings/generation', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
  }

  // MCP bindings — per-MCP-client voice/engine/personality mapping.
  async listMCPBindings(): Promise<MCPClientBindingListResponse> {
    return this.request<MCPClientBindingListResponse>('/mcp/bindings');
  }

  async upsertMCPBinding(
    data: MCPClientBindingUpsert,
  ): Promise<MCPClientBinding> {
    return this.request<MCPClientBinding>('/mcp/bindings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteMCPBinding(clientId: string): Promise<{ deleted: string }> {
    return this.request<{ deleted: string }>(
      `/mcp/bindings/${encodeURIComponent(clientId)}`,
      { method: 'DELETE' },
    );
  }

  // Model Management
  async getModelStatus(): Promise<ModelStatusListResponse> {
    return this.request<ModelStatusListResponse>('/models/status');
  }

  async getModelsCacheDir(): Promise<{ path: string }> {
    return this.request<{ path: string }>('/models/cache-dir');
  }

  async migrateModels(
    destination: string,
  ): Promise<{ source: string; destination: string; moved: number; errors: string[] }> {
    return this.request('/models/migrate', {
      method: 'POST',
      body: JSON.stringify({ destination }),
    });
  }

  getMigrationProgressUrl(): string {
    return `${this.getBaseUrl()}/models/migrate/progress`;
  }

  async triggerModelDownload(modelName: string): Promise<{ message: string }> {
    console.log(
      '[API] triggerModelDownload called for:',
      modelName,
      'at',
      new Date().toISOString(),
    );
    const result = await this.request<{ message: string }>('/models/download', {
      method: 'POST',
      body: JSON.stringify({ model_name: modelName } as ModelDownloadRequest),
    });
    console.log('[API] triggerModelDownload response:', result);
    return result;
  }

  async deleteModel(modelName: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/models/${modelName}`, {
      method: 'DELETE',
    });
  }

  async unloadModel(modelName: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/models/${modelName}/unload`, {
      method: 'POST',
    });
  }

  async cancelDownload(modelName: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/models/download/cancel', {
      method: 'POST',
      body: JSON.stringify({ model_name: modelName } as ModelDownloadRequest),
    });
  }

  // Task Management
  async getActiveTasks(): Promise<ActiveTasksResponse> {
    return this.request<ActiveTasksResponse>('/tasks/active');
  }

  async clearAllTasks(): Promise<{ message: string }> {
    return this.request<{ message: string }>('/tasks/clear', { method: 'POST' });
  }

  // Audio Channels
  async listChannels(): Promise<
    Array<{
      id: string;
      name: string;
      is_default: boolean;
      device_ids: string[];
      created_at: string;
    }>
  > {
    return this.request('/channels');
  }

  async createChannel(data: { name: string; device_ids: string[] }): Promise<{
    id: string;
    name: string;
    is_default: boolean;
    device_ids: string[];
    created_at: string;
  }> {
    return this.request('/channels', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateChannel(
    channelId: string,
    data: {
      name?: string;
      device_ids?: string[];
    },
  ): Promise<{
    id: string;
    name: string;
    is_default: boolean;
    device_ids: string[];
    created_at: string;
  }> {
    return this.request(`/channels/${channelId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteChannel(channelId: string): Promise<{ message: string }> {
    return this.request(`/channels/${channelId}`, {
      method: 'DELETE',
    });
  }

  async getChannelVoices(channelId: string): Promise<{ profile_ids: string[] }> {
    return this.request(`/channels/${channelId}/voices`);
  }

  async setChannelVoices(channelId: string, profileIds: string[]): Promise<{ message: string }> {
    return this.request(`/channels/${channelId}/voices`, {
      method: 'PUT',
      body: JSON.stringify({ profile_ids: profileIds }),
    });
  }

  async getProfileChannels(profileId: string): Promise<{ channel_ids: string[] }> {
    return this.request(`/profiles/${profileId}/channels`);
  }

  async setProfileChannels(profileId: string, channelIds: string[]): Promise<{ message: string }> {
    return this.request(`/profiles/${profileId}/channels`, {
      method: 'PUT',
      body: JSON.stringify({ channel_ids: channelIds }),
    });
  }

  // CUDA Backend Management
  async getCudaStatus(): Promise<CudaStatus> {
    return this.request<CudaStatus>('/backend/cuda-status');
  }

  async downloadCudaBackend(): Promise<{ message: string; progress_key: string }> {
    return this.request<{ message: string; progress_key: string }>('/backend/download-cuda', {
      method: 'POST',
    });
  }

  async deleteCudaBackend(): Promise<{ message: string }> {
    return this.request<{ message: string }>('/backend/cuda', {
      method: 'DELETE',
    });
  }

  // Stories
  async listStories(): Promise<StoryResponse[]> {
    return this.request<StoryResponse[]>('/stories');
  }

  async createStory(data: StoryCreate): Promise<StoryResponse> {
    return this.request<StoryResponse>('/stories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getStory(storyId: string): Promise<StoryDetailResponse> {
    return this.request<StoryDetailResponse>(`/stories/${storyId}`);
  }

  async updateStory(storyId: string, data: StoryCreate): Promise<StoryResponse> {
    return this.request<StoryResponse>(`/stories/${storyId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStory(storyId: string): Promise<void> {
    await this.request<void>(`/stories/${storyId}`, {
      method: 'DELETE',
    });
  }

  async addStoryItem(storyId: string, data: StoryItemCreate): Promise<StoryItemDetail> {
    return this.request<StoryItemDetail>(`/stories/${storyId}/items`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async removeStoryItem(storyId: string, itemId: string): Promise<void> {
    await this.request<void>(`/stories/${storyId}/items/${itemId}`, {
      method: 'DELETE',
    });
  }

  async updateStoryItemTimes(storyId: string, data: StoryItemBatchUpdate): Promise<void> {
    await this.request<void>(`/stories/${storyId}/items/times`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async reorderStoryItems(storyId: string, data: StoryItemReorder): Promise<StoryItemDetail[]> {
    return this.request<StoryItemDetail[]>(`/stories/${storyId}/items/reorder`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async moveStoryItem(
    storyId: string,
    itemId: string,
    data: StoryItemMove,
  ): Promise<StoryItemDetail> {
    return this.request<StoryItemDetail>(`/stories/${storyId}/items/${itemId}/move`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async trimStoryItem(
    storyId: string,
    itemId: string,
    data: StoryItemTrim,
  ): Promise<StoryItemDetail> {
    return this.request<StoryItemDetail>(`/stories/${storyId}/items/${itemId}/trim`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updateStoryItemVolume(
    storyId: string,
    itemId: string,
    data: StoryItemVolumeUpdate,
  ): Promise<StoryItemDetail> {
    return this.request<StoryItemDetail>(`/stories/${storyId}/items/${itemId}/volume`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async splitStoryItem(
    storyId: string,
    itemId: string,
    data: StoryItemSplit,
  ): Promise<StoryItemDetail[]> {
    return this.request<StoryItemDetail[]>(`/stories/${storyId}/items/${itemId}/split`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async duplicateStoryItem(storyId: string, itemId: string): Promise<StoryItemDetail> {
    return this.request<StoryItemDetail>(`/stories/${storyId}/items/${itemId}/duplicate`, {
      method: 'POST',
    });
  }

  async setStoryItemVersion(
    storyId: string,
    itemId: string,
    data: StoryItemVersionUpdate,
  ): Promise<StoryItemDetail> {
    return this.request<StoryItemDetail>(`/stories/${storyId}/items/${itemId}/version`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async exportStoryAudio(storyId: string): Promise<Blob> {
    const url = `${this.getBaseUrl()}/stories/${storyId}/export-audio`;
    const response = await fetch(url);

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.blob();
  }

  // Effects & Versions
  async getAvailableEffects(): Promise<AvailableEffectsResponse> {
    return this.request<AvailableEffectsResponse>('/effects/available');
  }

  async listEffectPresets(): Promise<EffectPresetResponse[]> {
    return this.request<EffectPresetResponse[]>('/effects/presets');
  }

  async createEffectPreset(data: EffectPresetCreate): Promise<EffectPresetResponse> {
    return this.request<EffectPresetResponse>('/effects/presets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateEffectPreset(
    presetId: string,
    data: { name?: string; description?: string; effects_chain?: EffectConfig[] },
  ): Promise<EffectPresetResponse> {
    return this.request<EffectPresetResponse>(`/effects/presets/${presetId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteEffectPreset(presetId: string): Promise<void> {
    await this.request<void>(`/effects/presets/${presetId}`, {
      method: 'DELETE',
    });
  }

  async listGenerationVersions(generationId: string): Promise<GenerationVersionResponse[]> {
    return this.request<GenerationVersionResponse[]>(`/generations/${generationId}/versions`);
  }

  async applyEffectsToGeneration(
    generationId: string,
    data: ApplyEffectsRequest,
  ): Promise<GenerationVersionResponse> {
    return this.request<GenerationVersionResponse>(
      `/generations/${generationId}/versions/apply-effects`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    );
  }

  async setDefaultVersion(
    generationId: string,
    versionId: string,
  ): Promise<GenerationVersionResponse> {
    return this.request<GenerationVersionResponse>(
      `/generations/${generationId}/versions/${versionId}/set-default`,
      { method: 'PUT' },
    );
  }

  async deleteGenerationVersion(generationId: string, versionId: string): Promise<void> {
    await this.request<void>(`/generations/${generationId}/versions/${versionId}`, {
      method: 'DELETE',
    });
  }

  getVersionAudioUrl(versionId: string): string {
    return `${this.getBaseUrl()}/audio/version/${versionId}`;
  }

  async updateProfileEffects(
    profileId: string,
    effectsChain: EffectConfig[] | null,
  ): Promise<VoiceProfileResponse> {
    return this.request<VoiceProfileResponse>(`/profiles/${profileId}/effects`, {
      method: 'PUT',
      body: JSON.stringify({ effects_chain: effectsChain }),
    });
  }

  async previewEffects(generationId: string, effectsChain: EffectConfig[]): Promise<Blob> {
    const url = `${this.getBaseUrl()}/effects/preview/${generationId}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ effects_chain: effectsChain }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      throw new Error(formatErrorDetail(error.detail, `HTTP error! status: ${response.status}`));
    }

    return response.blob();
  }

  // ═══════════════════════════════════════════════════════════════════
  // Audiobook workspace
  // ═══════════════════════════════════════════════════════════════════

  async listAudiobookProjects(): Promise<AudiobookProjectsListResponse> {
    return this.request<AudiobookProjectsListResponse>('/projects/audiobook');
  }

  async createAudiobookProject(
    data: AudiobookProjectCreate,
  ): Promise<AudiobookProjectResponse> {
    return this.request<AudiobookProjectResponse>('/projects/audiobook', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAudiobookProject(projectId: string): Promise<AudiobookProjectResponse> {
    return this.request<AudiobookProjectResponse>(`/projects/audiobook/${projectId}`);
  }

  async updateAudiobookProject(
    projectId: string,
    data: AudiobookProjectUpdate,
  ): Promise<AudiobookProjectResponse> {
    return this.request<AudiobookProjectResponse>(`/projects/audiobook/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteAudiobookProject(projectId: string): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/projects/audiobook/${projectId}`, {
      method: 'DELETE',
    });
  }

  async addAudiobookChapter(
    projectId: string,
    data: AudiobookChapterCreate,
  ): Promise<AudiobookProjectResponse> {
    return this.request<AudiobookProjectResponse>(
      `/projects/audiobook/${projectId}/chapters`,
      { method: 'POST', body: JSON.stringify(data) },
    );
  }

  async updateAudiobookChapter(
    projectId: string,
    chapterId: string,
    data: AudiobookChapterUpdate,
  ): Promise<AudiobookProjectResponse> {
    return this.request<AudiobookProjectResponse>(
      `/projects/audiobook/${projectId}/chapters/${chapterId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteAudiobookChapter(
    projectId: string,
    chapterId: string,
  ): Promise<AudiobookProjectResponse> {
    return this.request<AudiobookProjectResponse>(
      `/projects/audiobook/${projectId}/chapters/${chapterId}`,
      { method: 'DELETE' },
    );
  }

  async addAudiobookCharacter(
    projectId: string,
    data: AudiobookCharacterCreate,
  ): Promise<AudiobookProjectResponse> {
    return this.request<AudiobookProjectResponse>(
      `/projects/audiobook/${projectId}/characters`,
      { method: 'POST', body: JSON.stringify(data) },
    );
  }

  async updateAudiobookCharacter(
    projectId: string,
    characterId: string,
    data: AudiobookCharacterUpdate,
  ): Promise<AudiobookProjectResponse> {
    return this.request<AudiobookProjectResponse>(
      `/projects/audiobook/${projectId}/characters/${characterId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteAudiobookCharacter(
    projectId: string,
    characterId: string,
  ): Promise<AudiobookProjectResponse> {
    return this.request<AudiobookProjectResponse>(
      `/projects/audiobook/${projectId}/characters/${characterId}`,
      { method: 'DELETE' },
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // Documentary workspace
  // ═══════════════════════════════════════════════════════════════════

  async listDocumentaryProjects(): Promise<DocumentaryProjectsListResponse> {
    return this.request<DocumentaryProjectsListResponse>('/projects/documentary');
  }

  async createDocumentaryProject(
    data: DocumentaryProjectCreate,
  ): Promise<DocumentaryProjectResponse> {
    return this.request<DocumentaryProjectResponse>('/projects/documentary', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getDocumentaryProject(projectId: string): Promise<DocumentaryProjectResponse> {
    return this.request<DocumentaryProjectResponse>(`/projects/documentary/${projectId}`);
  }

  async updateDocumentaryProject(
    projectId: string,
    data: DocumentaryProjectUpdate,
  ): Promise<DocumentaryProjectResponse> {
    return this.request<DocumentaryProjectResponse>(
      `/projects/documentary/${projectId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteDocumentaryProject(projectId: string): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/projects/documentary/${projectId}`, {
      method: 'DELETE',
    });
  }

  async addDocumentaryScene(
    projectId: string,
    data: DocumentarySceneCreate,
  ): Promise<DocumentaryProjectResponse> {
    return this.request<DocumentaryProjectResponse>(
      `/projects/documentary/${projectId}/scenes`,
      { method: 'POST', body: JSON.stringify(data) },
    );
  }

  async updateDocumentaryScene(
    projectId: string,
    sceneId: string,
    data: DocumentarySceneUpdate,
  ): Promise<DocumentaryProjectResponse> {
    return this.request<DocumentaryProjectResponse>(
      `/projects/documentary/${projectId}/scenes/${sceneId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteDocumentaryScene(
    projectId: string,
    sceneId: string,
  ): Promise<DocumentaryProjectResponse> {
    return this.request<DocumentaryProjectResponse>(
      `/projects/documentary/${projectId}/scenes/${sceneId}`,
      { method: 'DELETE' },
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // Podcast workspace
  // ═══════════════════════════════════════════════════════════════════

  async listPodcastProjects(): Promise<PodcastProjectsListResponse> {
    return this.request<PodcastProjectsListResponse>('/projects/podcast');
  }

  async createPodcastProject(
    data: PodcastProjectCreate,
  ): Promise<PodcastProjectResponse> {
    return this.request<PodcastProjectResponse>('/projects/podcast', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPodcastProject(projectId: string): Promise<PodcastProjectResponse> {
    return this.request<PodcastProjectResponse>(`/projects/podcast/${projectId}`);
  }

  async updatePodcastProject(
    projectId: string,
    data: PodcastProjectUpdate,
  ): Promise<PodcastProjectResponse> {
    return this.request<PodcastProjectResponse>(`/projects/podcast/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deletePodcastProject(projectId: string): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/projects/podcast/${projectId}`, {
      method: 'DELETE',
    });
  }

  async listPodcastTemplates(): Promise<{
    templates: { id: string; name: string; description?: string }[];
  }> {
    return this.request('/projects/podcast/templates');
  }

  async applyPodcastTemplate(
    projectId: string,
    templateId: string,
  ): Promise<PodcastProjectResponse> {
    return this.request<PodcastProjectResponse>(
      `/projects/podcast/${projectId}/templates/${templateId}/apply`,
      { method: 'POST' },
    );
  }

  async addPodcastTurn(
    projectId: string,
    data: PodcastTurnCreate,
  ): Promise<PodcastProjectResponse> {
    return this.request<PodcastProjectResponse>(
      `/projects/podcast/${projectId}/turns`,
      { method: 'POST', body: JSON.stringify(data) },
    );
  }

  async updatePodcastTurn(
    projectId: string,
    turnId: string,
    data: PodcastTurnUpdate,
  ): Promise<PodcastProjectResponse> {
    return this.request<PodcastProjectResponse>(
      `/projects/podcast/${projectId}/turns/${turnId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deletePodcastTurn(
    projectId: string,
    turnId: string,
  ): Promise<PodcastProjectResponse> {
    return this.request<PodcastProjectResponse>(
      `/projects/podcast/${projectId}/turns/${turnId}`,
      { method: 'DELETE' },
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // Storytelling workspace
  // ═══════════════════════════════════════════════════════════════════

  async listStorytellingProjects(): Promise<StorytellingProjectsListResponse> {
    return this.request<StorytellingProjectsListResponse>('/projects/storytelling');
  }

  async createStorytellingProject(
    data: StorytellingProjectCreate,
  ): Promise<StorytellingProjectResponse> {
    return this.request<StorytellingProjectResponse>('/projects/storytelling', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getStorytellingProject(
    projectId: string,
  ): Promise<StorytellingProjectResponse> {
    return this.request<StorytellingProjectResponse>(
      `/projects/storytelling/${projectId}`,
    );
  }

  async updateStorytellingProject(
    projectId: string,
    data: StorytellingProjectUpdate,
  ): Promise<StorytellingProjectResponse> {
    return this.request<StorytellingProjectResponse>(
      `/projects/storytelling/${projectId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteStorytellingProject(projectId: string): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(
      `/projects/storytelling/${projectId}`,
      { method: 'DELETE' },
    );
  }

  async addStorytellingCharacter(
    projectId: string,
    data: StoryCharacterCreate,
  ): Promise<StorytellingProjectResponse> {
    return this.request<StorytellingProjectResponse>(
      `/projects/storytelling/${projectId}/characters`,
      { method: 'POST', body: JSON.stringify(data) },
    );
  }

  async updateStorytellingCharacter(
    projectId: string,
    characterId: string,
    data: StoryCharacterUpdate,
  ): Promise<StorytellingProjectResponse> {
    return this.request<StorytellingProjectResponse>(
      `/projects/storytelling/${projectId}/characters/${characterId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteStorytellingCharacter(
    projectId: string,
    characterId: string,
  ): Promise<StorytellingProjectResponse> {
    return this.request<StorytellingProjectResponse>(
      `/projects/storytelling/${projectId}/characters/${characterId}`,
      { method: 'DELETE' },
    );
  }

  async addStorytellingParagraph(
    projectId: string,
    data: StoryParagraphCreate,
  ): Promise<StorytellingProjectResponse> {
    return this.request<StorytellingProjectResponse>(
      `/projects/storytelling/${projectId}/paragraphs`,
      { method: 'POST', body: JSON.stringify(data) },
    );
  }

  async updateStorytellingParagraph(
    projectId: string,
    paragraphId: string,
    data: StoryParagraphUpdate,
  ): Promise<StorytellingProjectResponse> {
    return this.request<StorytellingProjectResponse>(
      `/projects/storytelling/${projectId}/paragraphs/${paragraphId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteStorytellingParagraph(
    projectId: string,
    paragraphId: string,
  ): Promise<StorytellingProjectResponse> {
    return this.request<StorytellingProjectResponse>(
      `/projects/storytelling/${projectId}/paragraphs/${paragraphId}`,
      { method: 'DELETE' },
    );
  }

  async listSfxLibrary(category?: string, search?: string): Promise<{
    sfx: { id: string; name: string; category: string; file_path: string }[];
  }> {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    const qs = params.toString();
    return this.request(`/projects/storytelling/sfx-library${qs ? `?${qs}` : ''}`);
  }

  async listSfxCategories(): Promise<{ categories: string[] }> {
    return this.request('/projects/storytelling/sfx-library/categories');
  }

  // ═══════════════════════════════════════════════════════════════════
  // Commercial workspace
  // ═══════════════════════════════════════════════════════════════════

  async listEmotionPresets(): Promise<EmotionPresetsListResponse> {
    return this.request<EmotionPresetsListResponse>('/projects/commercial/presets');
  }

  async listCommercialProjects(): Promise<CommercialProjectsListResponse> {
    return this.request<CommercialProjectsListResponse>('/projects/commercial');
  }

  async createCommercialProject(
    data: CommercialProjectCreate,
  ): Promise<CommercialProjectResponse> {
    return this.request<CommercialProjectResponse>('/projects/commercial', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getCommercialProject(
    projectId: string,
  ): Promise<CommercialProjectResponse> {
    return this.request<CommercialProjectResponse>(
      `/projects/commercial/${projectId}`,
    );
  }

  async updateCommercialProject(
    projectId: string,
    data: CommercialProjectUpdate,
  ): Promise<CommercialProjectResponse> {
    return this.request<CommercialProjectResponse>(
      `/projects/commercial/${projectId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteCommercialProject(
    projectId: string,
  ): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(
      `/projects/commercial/${projectId}`,
      { method: 'DELETE' },
    );
  }

  async addCommercialSegment(
    projectId: string,
    data: CommercialSegmentCreate,
  ): Promise<CommercialProjectResponse> {
    return this.request<CommercialProjectResponse>(
      `/projects/commercial/${projectId}/segments`,
      { method: 'POST', body: JSON.stringify(data) },
    );
  }

  async updateCommercialSegment(
    projectId: string,
    segmentId: string,
    data: CommercialSegmentUpdate,
  ): Promise<CommercialProjectResponse> {
    return this.request<CommercialProjectResponse>(
      `/projects/commercial/${projectId}/segments/${segmentId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteCommercialSegment(
    projectId: string,
    segmentId: string,
  ): Promise<CommercialProjectResponse> {
    return this.request<CommercialProjectResponse>(
      `/projects/commercial/${projectId}/segments/${segmentId}`,
      { method: 'DELETE' },
    );
  }

  async reorderCommercialSegments(
    projectId: string,
    segmentIds: string[],
  ): Promise<CommercialProjectResponse> {
    return this.request<CommercialProjectResponse>(
      `/projects/commercial/${projectId}/segments/reorder`,
      { method: 'POST', body: JSON.stringify({ scene_ids: segmentIds }) },
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // Music workspace
  // ═══════════════════════════════════════════════════════════════════

  async listMusicProjects(): Promise<MusicProjectsListResponse> {
    return this.request<MusicProjectsListResponse>('/music/projects');
  }

  async createMusicProject(
    data: MusicProjectCreate,
  ): Promise<MusicProjectResponse> {
    return this.request<MusicProjectResponse>('/music/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMusicProject(projectId: string): Promise<MusicProjectResponse> {
    return this.request<MusicProjectResponse>(`/music/projects/${projectId}`);
  }

  async updateMusicProject(
    projectId: string,
    data: MusicProjectUpdate,
  ): Promise<MusicProjectResponse> {
    return this.request<MusicProjectResponse>(
      `/music/projects/${projectId}`,
      { method: 'PATCH', body: JSON.stringify(data) },
    );
  }

  async deleteMusicProject(projectId: string): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(
      `/music/projects/${projectId}`,
      { method: 'DELETE' },
    );
  }

  async generateMusic(
    data: MusicGenerateRequest,
  ): Promise<MusicTaskStatus> {
    return this.request<MusicTaskStatus>('/music/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMusicTaskStatus(taskId: string): Promise<MusicTaskStatus> {
    return this.request<MusicTaskStatus>(`/music/status/${taskId}`);
  }

  async listMusicStyles(): Promise<MusicStyleListResponse> {
    return this.request<MusicStyleListResponse>('/music/styles');
  }

  // ═══════════════════════════════════════════════════════════════════
  // Plugin Marketplace
  // ═══════════════════════════════════════════════════════════════════

  async browsePlugins(params?: {
    query?: string;
    category?: string | null;
    page?: number;
    page_size?: number;
    sort_by?: string;
  }): Promise<PluginListResponse> {
    const searchParams = new URLSearchParams();
    if (params?.query) searchParams.set('query', params.query);
    if (params?.category) searchParams.set('category', params.category);
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.page_size) searchParams.set('page_size', String(params.page_size));
    if (params?.sort_by) searchParams.set('sort_by', params.sort_by);
    const qs = searchParams.toString();
    return this.request<PluginListResponse>(`/plugins${qs ? `?${qs}` : ''}`);
  }

  async listInstalledPlugins(): Promise<PluginListResponse> {
    return this.request<PluginListResponse>('/plugins/installed');
  }

  async searchPlugins(params: {
    query: string;
    category?: string | null;
    page?: number;
    page_size?: number;
    sort_by?: string;
  }): Promise<PluginListResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set('query', params.query);
    if (params.category) searchParams.set('category', params.category);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.page_size) searchParams.set('page_size', String(params.page_size));
    if (params.sort_by) searchParams.set('sort_by', params.sort_by);
    return this.request<PluginListResponse>(`/plugins/search?${searchParams.toString()}`);
  }

  async getPlugin(pluginId: string): Promise<{ plugin: PluginInfo }> {
    return this.request<{ plugin: PluginInfo }>(`/plugins/${pluginId}`);
  }

  async installPlugin(
    data: PluginInstallRequest,
  ): Promise<{ status: string; plugin: PluginInfo }> {
    return this.request<{ status: string; plugin: PluginInfo }>('/plugins/install', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async uninstallPlugin(
    pluginId: string,
    removeData = true,
  ): Promise<{ status: string; plugin_id: string }> {
    return this.request<{ status: string; plugin_id: string }>(
      `/plugins/${pluginId}?remove_data=${removeData}`,
      { method: 'DELETE' },
    );
  }

  async togglePlugin(
    pluginId: string,
  ): Promise<{ status: string; plugin: PluginInfo }> {
    return this.request<{ status: string; plugin: PluginInfo }>(
      `/plugins/${pluginId}/toggle`,
      { method: 'POST' },
    );
  }

  async ratePlugin(
    pluginId: string,
    data: PluginRateRequest,
  ): Promise<{ status: string; review: PluginReview }> {
    return this.request<{ status: string; review: PluginReview }>(
      `/plugins/${pluginId}/rate`,
      { method: 'POST', body: JSON.stringify(data) },
    );
  }

  async getPluginReviews(
    pluginId: string,
  ): Promise<PluginReviewsResponse> {
    return this.request<PluginReviewsResponse>(`/plugins/${pluginId}/reviews`);
  }

  async listPluginCategories(): Promise<PluginCategoriesResponse> {
    return this.request<PluginCategoriesResponse>('/plugins/categories');
  }

  async checkPluginUpdates(): Promise<PluginUpdatesResponse> {
    return this.request<PluginUpdatesResponse>('/plugins/updates');
  }

  // ═══════════════════════════════════════════════════════════════════
  // Mobile Adapter
  // ═══════════════════════════════════════════════════════════════════

  async exportMobileProject(
    data: ExportMobileRequest,
  ): Promise<MobileProjectResponse> {
    return this.request<MobileProjectResponse>('/mobile/export', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async importMobileProject(
    data: ImportMobileRequest,
  ): Promise<{ status: string; project: MobileProject }> {
    return this.request<{ status: string; project: MobileProject }>('/mobile/import', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMobileSyncStatus(
    projectId: string,
  ): Promise<MobileSyncStatusResponse> {
    return this.request<MobileSyncStatusResponse>(
      `/mobile/sync/status?project_id=${encodeURIComponent(projectId)}`,
    );
  }

  async generateQRCode(
    projectId: string,
  ): Promise<QRCodeResponse> {
    return this.request<QRCodeResponse>(
      `/mobile/qrcode?project_id=${encodeURIComponent(projectId)}`,
    );
  }

  async getMobileAudioConfig(
    sampleRate = 16000,
  ): Promise<{ config: MobileConversionConfig }> {
    return this.request<{ config: MobileConversionConfig }>(
      `/mobile/config/audio?sample_rate=${sampleRate}`,
    );
  }

  async getMobileQuantConfig(): Promise<{ config: MobileConversionConfig }> {
    return this.request<{ config: MobileConversionConfig }>('/mobile/config/quant');
  }
}

export const apiClient = new ApiClient();
