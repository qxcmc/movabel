// API Types matching backend Pydantic models
import type { LanguageCode } from '@/lib/constants/languages';

export type VoiceType = 'cloned' | 'preset' | 'designed';

export interface VoiceProfileCreate {
  name: string;
  description?: string;
  language: LanguageCode;
  voice_type?: VoiceType;
  preset_engine?: string;
  preset_voice_id?: string;
  design_prompt?: string;
  default_engine?: string;
  /** Free-form character prompt used by compose and the `/generate` personality-rewrite path. */
  personality?: string;
}

export interface VoiceProfileResponse {
  id: string;
  name: string;
  description?: string;
  language: string;
  avatar_path?: string;
  effects_chain?: EffectConfig[];
  voice_type: VoiceType;
  preset_engine?: string;
  preset_voice_id?: string;
  design_prompt?: string;
  default_engine?: string;
  personality?: string | null;
  generation_count: number;
  sample_count: number;
  created_at: string;
  updated_at: string;
}

/** Response returned by /profiles/{id}/compose. */
export interface PersonalityTextResponse {
  text: string;
  model_size: string;
}

export interface PresetVoice {
  voice_id: string;
  name: string;
  gender: 'male' | 'female';
  language: string;
}

export interface ProfileSampleCreate {
  reference_text: string;
}

export interface ProfileSampleResponse {
  id: string;
  profile_id: string;
  audio_path: string;
  reference_text: string;
}

export interface EffectConfig {
  type: string;
  enabled: boolean;
  params: Record<string, number>;
}

export interface GenerationRequest {
  profile_id: string;
  text: string;
  language: LanguageCode;
  seed?: number;
  model_size?: '1.7B' | '0.6B' | '1B' | '3B';
  engine?:
    | 'qwen'
    | 'qwen_custom_voice'
    | 'luxtts'
    | 'chatterbox'
    | 'chatterbox_turbo'
    | 'tada'
    | 'kokoro';
  instruct?: string;
  /** When true and the profile has a personality prompt, input text is rewritten in-character before TTS. */
  personality?: boolean;
  max_chunk_chars?: number;
  crossfade_ms?: number;
  normalize?: boolean;
  effects_chain?: EffectConfig[];
}

export interface GenerationVersionResponse {
  id: string;
  generation_id: string;
  label: string;
  audio_path: string;
  effects_chain?: EffectConfig[];
  source_version_id?: string;
  is_default: boolean;
  created_at: string;
}

export interface GenerationResponse {
  id: string;
  profile_id: string;
  text: string;
  language: string;
  audio_path?: string;
  duration?: number;
  seed?: number;
  instruct?: string;
  engine?: string;
  model_size?: string;
  status: 'loading_model' | 'generating' | 'completed' | 'failed';
  error?: string;
  is_favorited?: boolean;
  created_at: string;
  versions?: GenerationVersionResponse[];
  active_version_id?: string;
}

export interface HistoryQuery {
  profile_id?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface HistoryResponse extends GenerationResponse {
  profile_name: string;
  versions?: GenerationVersionResponse[];
  active_version_id?: string;
}

export interface HistoryListResponse {
  items: HistoryResponse[];
  total: number;
}

export type WhisperModelSize = 'base' | 'small' | 'medium' | 'large' | 'turbo';

export type Qwen3ModelSize = '0.6B' | '1.7B' | '4B';

export type CaptureSource = 'dictation' | 'recording' | 'file';

/**
 * Snapshot of the accessibility-focused UI element at chord-start. Emitted
 * from Rust as part of the ``dictate:start`` payload so the frontend can
 * pass it back to ``paste_final_text`` once the final text is ready.
 */
export interface FocusSnapshot {
  pid: number;
  bundle_id: string | null;
  role: string | null;
}

export interface RefinementFlags {
  smart_cleanup: boolean;
  self_correction: boolean;
  preserve_technical: boolean;
}

export interface CaptureResponse {
  id: string;
  audio_path: string;
  source: CaptureSource;
  language?: string | null;
  duration_ms?: number | null;
  transcript_raw: string;
  transcript_refined?: string | null;
  stt_model?: string | null;
  llm_model?: string | null;
  refinement_flags?: RefinementFlags | null;
  created_at: string;
}

export interface CaptureListResponse {
  items: CaptureResponse[];
  total: number;
}

/**
 * Response of ``POST /captures``. Adds ``auto_refine`` and ``allow_auto_paste``
 * — the server's current settings captured at request time — so the client
 * can decide whether to chain a refine call and whether to fire the
 * synthetic-paste pipeline without relying on its own (possibly stale) copy
 * of capture_settings.
 */
export interface CaptureCreateResponse extends CaptureResponse {
  auto_refine: boolean;
  allow_auto_paste: boolean;
}

export interface CaptureRefineRequest {
  flags?: RefinementFlags;
  model_size?: Qwen3ModelSize;
}

export interface CaptureRetranscribeRequest {
  model?: WhisperModelSize;
  language?: LanguageCode;
}

export interface CaptureSettings {
  stt_model: WhisperModelSize;
  language: string;
  auto_refine: boolean;
  llm_model: Qwen3ModelSize;
  smart_cleanup: boolean;
  self_correction: boolean;
  preserve_technical: boolean;
  allow_auto_paste: boolean;
  default_playback_voice_id: string | null;
  /** Whether the global keyboard hotkey is armed. Off by default — turning
   *  this on triggers the macOS Input Monitoring TCC prompt. */
  hotkey_enabled: boolean;
  /** keytap key names. Defaults are platform-specific right-hand modifiers. */
  chord_push_to_talk_keys: string[];
  /** keytap key names. Toggle adds Space to the platform-specific PTT chord. */
  chord_toggle_to_talk_keys: string[];
}

export type CaptureSettingsUpdate = Partial<CaptureSettings>;

/**
 * One row in the dictation readiness checklist. ``model_name`` is the
 * canonical id understood by ``POST /models/download`` so the UI can wire a
 * one-click "Download" button without a second lookup.
 */
export interface ModelReadiness {
  ready: boolean;
  model_name: string;
  display_name: string;
  size: string;
  size_mb?: number | null;
}

/** Backend half of the dictation readiness check. The frontend combines this
 *  with TCC permission state into the full checklist used by useDictationReadiness. */
export interface CaptureReadinessResponse {
  stt: ModelReadiness;
  llm: ModelReadiness;
}

export interface GenerationSettings {
  max_chunk_chars: number;
  crossfade_ms: number;
  normalize_audio: boolean;
  autoplay_on_generate: boolean;
}

export type GenerationSettingsUpdate = Partial<GenerationSettings>;

export interface TranscriptionRequest {
  language?: LanguageCode;
  model?: WhisperModelSize;
}

export interface TranscriptionResponse {
  text: string;
  duration: number;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  model_downloaded?: boolean;
  model_size?: string;
  gpu_available: boolean;
  gpu_type?: string;
  vram_used_mb?: number;
  backend_type?: string;
  backend_variant?: string; // "cpu" or "cuda"
}

export interface CudaDownloadProgress {
  model_name: string;
  current: number;
  total: number;
  progress: number;
  filename?: string;
  status: 'downloading' | 'extracting' | 'complete' | 'error';
  timestamp: string;
  error?: string;
}

export interface CudaStatus {
  available: boolean; // CUDA binary exists on disk
  active: boolean; // Currently running the CUDA binary
  binary_path?: string;
  downloading: boolean; // Download in progress
  download_progress?: CudaDownloadProgress;
}

export interface ModelProgress {
  model_name: string;
  current: number;
  total: number;
  progress: number;
  filename?: string;
  status: 'downloading' | 'extracting' | 'complete' | 'error';
  timestamp: string;
  error?: string;
}

export interface ModelStatus {
  model_name: string;
  display_name: string;
  hf_repo_id?: string; // HuggingFace repository ID
  downloaded: boolean;
  downloading: boolean; // True if download is in progress
  size_mb?: number;
  loaded: boolean;
}

export interface HuggingFaceModelInfo {
  id: string;
  author: string;
  lastModified: string;
  pipeline_tag?: string;
  library_name?: string;
  downloads: number;
  likes: number;
  tags: string[];
  cardData?: {
    license?: string;
    language?: string[];
    pipeline_tag?: string;
  };
}

export interface ModelStatusListResponse {
  models: ModelStatus[];
}

export interface ModelDownloadRequest {
  model_name: string;
}

export interface ActiveDownloadTask {
  model_name: string;
  status: string;
  started_at: string;
  error?: string;
  progress?: number; // 0-100 percentage
  current?: number; // bytes downloaded
  total?: number; // total bytes
  filename?: string; // current file being downloaded
}

export interface ActiveGenerationTask {
  task_id: string;
  profile_id: string;
  text_preview: string;
  started_at: string;
}

export interface ActiveTasksResponse {
  downloads: ActiveDownloadTask[];
  generations: ActiveGenerationTask[];
}

export interface StoryCreate {
  name: string;
  description?: string;
}

export interface StoryResponse {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  item_count: number;
}

export interface StoryItemDetail {
  id: string;
  story_id: string;
  generation_id: string;
  version_id?: string;
  start_time_ms: number;
  track: number;
  trim_start_ms: number;
  trim_end_ms: number;
  created_at: string;
  profile_id: string;
  profile_name: string;
  text: string;
  language: string;
  audio_path: string;
  duration: number;
  seed?: number;
  instruct?: string;
  engine?: string;
  volume: number;
  generation_created_at: string;
  versions?: GenerationVersionResponse[];
  active_version_id?: string;
}

export interface StoryItemVolumeUpdate {
  volume: number;
}

export interface StoryItemVersionUpdate {
  version_id: string | null;
}

export interface StoryDetailResponse {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  items: StoryItemDetail[];
}

export interface StoryItemCreate {
  generation_id: string;
  start_time_ms?: number;
  track?: number;
}

export interface StoryItemUpdateTime {
  generation_id: string;
  start_time_ms: number;
}

export interface StoryItemBatchUpdate {
  updates: StoryItemUpdateTime[];
}

export interface StoryItemReorder {
  generation_ids: string[];
}

export interface StoryItemMove {
  start_time_ms: number;
  track: number;
}

export interface StoryItemTrim {
  trim_start_ms: number;
  trim_end_ms: number;
}

export interface StoryItemSplit {
  split_time_ms: number;
}

// Effects

export interface EffectPresetResponse {
  id: string;
  name: string;
  description?: string;
  effects_chain: EffectConfig[];
  is_builtin: boolean;
  created_at: string;
}

export interface EffectPresetCreate {
  name: string;
  description?: string;
  effects_chain: EffectConfig[];
}

export interface EffectPresetUpdate {
  name?: string;
  description?: string;
  effects_chain?: EffectConfig[];
}

export interface AvailableEffectParam {
  default: number;
  min: number;
  max: number;
  step: number;
  description: string;
}

export interface AvailableEffect {
  type: string;
  label: string;
  description: string;
  params: Record<string, AvailableEffectParam>;
}

export interface AvailableEffectsResponse {
  effects: AvailableEffect[];
}

export interface ApplyEffectsRequest {
  effects_chain: EffectConfig[];
  source_version_id?: string;
  label?: string;
  set_as_default?: boolean;
}

/* ─── MCP ─────────────────────────────────────────────────────────────── */

export interface MCPClientBinding {
  client_id: string;
  label: string | null;
  profile_id: string | null;
  default_engine: string | null;
  default_personality: boolean;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MCPClientBindingUpsert {
  client_id: string;
  label?: string | null;
  profile_id?: string | null;
  default_engine?: string | null;
  default_personality?: boolean;
}

export interface MCPClientBindingListResponse {
  items: MCPClientBinding[];
}

/* ─── Audiobook workspace ─────────────────────────────────────────────── */

export interface AudiobookChapter {
  id: string;
  title: string;
  text: string;
  order: number;
  segments?: unknown[];
}

export interface AudiobookCharacter {
  id: string;
  name: string;
  voice_profile_id?: string | null;
  description?: string;
}

export interface AudiobookProject {
  id: string;
  title: string;
  author?: string;
  source_text?: string;
  voice_profile_id?: string | null;
  narrator_style?: string;
  bgm_preset?: string;
  chapters: AudiobookChapter[];
  characters: AudiobookCharacter[];
  created_at: string;
  updated_at: string;
}

export interface AudiobookProjectSummary {
  id: string;
  title: string;
  author?: string;
  narrator_style?: string;
  bgm_preset?: string;
  chapter_count: number;
  character_count: number;
  created_at: string;
  updated_at: string;
}

export interface AudiobookProjectCreate {
  title: string;
  author?: string;
  source_text?: string;
  voice_profile_id?: string | null;
  narrator_style?: string;
  bgm_preset?: string;
}

export type AudiobookProjectUpdate = Partial<AudiobookProjectCreate>;

export interface AudiobookChapterCreate {
  title: string;
  text: string;
}

export interface AudiobookChapterUpdate {
  title?: string;
  text?: string;
}

export interface AudiobookCharacterCreate {
  name: string;
  voice_profile_id?: string | null;
  description?: string;
}

export interface AudiobookCharacterUpdate {
  name?: string;
  voice_profile_id?: string | null;
  description?: string;
}

export interface AudiobookProjectResponse {
  project: AudiobookProject;
}

export interface AudiobookProjectsListResponse {
  projects: AudiobookProjectSummary[];
  total: number;
}

/* ─── Documentary workspace ───────────────────────────────────────────── */

export interface DocumentaryScene {
  id: string;
  title?: string;
  text: string;
  order: number;
  voice_profile_id?: string | null;
  timecode_in?: string;
  timecode_out?: string;
}

export interface DocumentaryProject {
  id: string;
  title: string;
  topic?: string;
  script?: string;
  style?: string;
  voice_profile_id?: string | null;
  bgm_preset?: string;
  reference_track_path?: string;
  reference_duration?: number;
  scenes: DocumentaryScene[];
  created_at: string;
  updated_at: string;
}

export interface DocumentaryProjectSummary {
  id: string;
  title: string;
  topic?: string;
  style?: string;
  bgm_preset?: string;
  scene_count: number;
  created_at: string;
  updated_at: string;
}

export interface DocumentaryProjectCreate {
  title: string;
  topic?: string;
  script?: string;
  style?: string;
  voice_profile_id?: string | null;
  bgm_preset?: string;
}

export type DocumentaryProjectUpdate = Partial<DocumentaryProjectCreate>;

export interface DocumentarySceneCreate {
  title?: string;
  text: string;
  voice_profile_id?: string | null;
}

export interface DocumentarySceneUpdate {
  title?: string;
  text?: string;
  voice_profile_id?: string | null;
  timecode_in?: string;
  timecode_out?: string;
}

export interface DocumentaryProjectResponse {
  project: DocumentaryProject;
}

export interface DocumentaryProjectsListResponse {
  projects: DocumentaryProjectSummary[];
  total: number;
}

/* ─── Podcast workspace ───────────────────────────────────────────────── */

export interface PodcastTurn {
  id: string;
  speaker: 'host' | 'guest' | string;
  text: string;
  order: number;
  voice_profile_id?: string | null;
}

export interface PodcastProject {
  id: string;
  title: string;
  description?: string;
  host_profile_id?: string | null;
  guest_profile_id?: string | null;
  topic?: string;
  template_id?: string | null;
  turns: PodcastTurn[];
  intro?: string;
  outro?: string;
  created_at: string;
  updated_at: string;
}

export interface PodcastProjectSummary {
  id: string;
  title: string;
  description?: string;
  topic?: string;
  template_id?: string | null;
  turn_count: number;
  created_at: string;
  updated_at: string;
}

export interface PodcastProjectCreate {
  title: string;
  description?: string;
  host_profile_id?: string | null;
  guest_profile_id?: string | null;
  topic?: string;
}

export type PodcastProjectUpdate = Partial<PodcastProjectCreate>;

export interface PodcastTurnCreate {
  speaker: string;
  text: string;
  voice_profile_id?: string | null;
}

export interface PodcastTurnUpdate {
  speaker?: string;
  text?: string;
  voice_profile_id?: string | null;
}

export interface PodcastTemplate {
  id: string;
  name: string;
  description?: string;
  structure?: string[];
}

export interface PodcastProjectResponse {
  project: PodcastProject;
}

export interface PodcastProjectsListResponse {
  projects: PodcastProjectSummary[];
  total: number;
}

/* ─── Storytelling workspace ──────────────────────────────────────────── */

export interface StoryCharacter {
  id: string;
  name: string;
  voice_profile_id?: string | null;
  description?: string;
}

export interface StoryParagraph {
  id: string;
  text: string;
  order: number;
  character_id?: string | null;
  is_dialogue: boolean;
}

export interface StorySfxCue {
  id: string;
  file_path: string;
  label?: string;
  position_ms?: number;
}

export interface StorytellingProject {
  id: string;
  title: string;
  genre?: string;
  target_age?: string;
  voice_profile_id?: string | null;
  sfx_enabled: boolean;
  characters: StoryCharacter[];
  paragraphs: StoryParagraph[];
  sfx_cues: StorySfxCue[];
  created_at: string;
  updated_at: string;
}

export interface StorytellingProjectSummary {
  id: string;
  title: string;
  genre?: string;
  target_age?: string;
  sfx_enabled: boolean;
  character_count: number;
  paragraph_count: number;
  created_at: string;
  updated_at: string;
}

export interface StorytellingProjectCreate {
  title: string;
  genre?: string;
  target_age?: string;
  voice_profile_id?: string | null;
  sfx_enabled?: boolean;
}

export type StorytellingProjectUpdate = Partial<StorytellingProjectCreate>;

export interface StoryCharacterCreate {
  name: string;
  voice_profile_id?: string | null;
  description?: string;
}

export interface StoryCharacterUpdate {
  name?: string;
  voice_profile_id?: string | null;
  description?: string;
}

export interface StoryParagraphCreate {
  text: string;
  character_id?: string | null;
}

export interface StoryParagraphUpdate {
  text?: string;
  character_id?: string | null;
}

export interface SfxLibraryItem {
  id: string;
  name: string;
  category: string;
  file_path: string;
  description?: string;
}

export interface StorytellingProjectResponse {
  project: StorytellingProject;
}

export interface StorytellingProjectsListResponse {
  projects: StorytellingProjectSummary[];
  total: number;
}

/* ─── Commercial workspace ──────────────────────────────────────────── */

export interface EmotionPreset {
  id: string;
  name: string;
  description: string;
  category: string;
  pitch_shift: number;
  speed_multiplier: number;
  energy: number;
  pause_pattern: string;
}

export interface SpeedPoint {
  position: number;
  multiplier: number;
}

export interface CommercialSegment {
  id: string;
  text: string;
  language: string;
  voice_profile_id: string | null;
  voice_name: string;
  emotion_preset_id: string | null;
  speed_points: SpeedPoint[];
  generation_id: string | null;
  status: string;
  sort_index: number;
}

export interface CommercialProject {
  id: string;
  name: string;
  description: string;
  target_duration_sec: number | null;
  background_audio_path: string | null;
  background_volume: number;
  segments: CommercialSegment[];
  created_at: string;
  updated_at: string;
}

export interface CommercialProjectSummary {
  id: string;
  name: string;
  description?: string;
  target_duration_sec?: number | null;
  segment_count: number;
  created_at: string;
  updated_at: string;
}

export interface CommercialSegmentCreate {
  text: string;
  language?: string;
  voice_profile_id?: string | null;
  voice_name?: string;
  emotion_preset_id?: string | null;
  sort_index?: number;
}

export interface CommercialSegmentUpdate {
  text?: string;
  language?: string;
  voice_profile_id?: string | null;
  voice_name?: string;
  emotion_preset_id?: string | null;
  speed_points?: SpeedPoint[];
  sort_index?: number;
}

export interface CommercialProjectCreate {
  name: string;
  description?: string;
  target_duration_sec?: number | null;
}

export type CommercialProjectUpdate = Partial<
  CommercialProjectCreate & {
    background_audio_path?: string | null;
    background_volume?: number;
  }
>;

export interface CommercialProjectResponse {
  project: CommercialProject;
}

export interface CommercialProjectsListResponse {
  projects: CommercialProjectSummary[];
  total: number;
}

export interface EmotionPresetsListResponse {
  presets: EmotionPreset[];
}

/* ─── Music workspace ───────────────────────────────────────────────── */

export interface MusicStyle {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
}

export interface MusicProject {
  id: string;
  name: string;
  description: string;
  prompt: string;
  style: string | null;
  duration: number;
  output_paths: string[];
  created_at: string;
  updated_at: string;
}

export interface MusicProjectCreate {
  name: string;
  description?: string;
  prompt?: string;
  style?: string | null;
  duration?: number;
}

export type MusicProjectUpdate = Partial<MusicProjectCreate>;

export interface MusicGenerateRequest {
  prompt: string;
  duration?: number;
  temperature?: number;
  top_k?: number;
  guidance_scale?: number;
  style?: string | null;
}

export interface MusicTaskStatus {
  task_id: string;
  status: string;
  progress: number;
  output_path: string | null;
  error: string | null;
  created_at: string;
}

export interface MusicProjectResponse {
  project: MusicProject;
}

export interface MusicProjectsListResponse {
  projects: MusicProject[];
  total: number;
}

export interface MusicStyleListResponse {
  styles: MusicStyle[];
  total: number;
}

// ═══════════════════════════════════════════════════════════════════
// Plugin Marketplace
// ═══════════════════════════════════════════════════════════════════

export interface PluginCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  plugin_count: number;
}

export interface PluginManifestEntry {
  type: string;
  module: string;
  class_name: string;
}

export interface PluginPermission {
  name: string;
  description: string;
}

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  min_app_version: string;
  author: string;
  description: string;
  license: string;
  homepage: string;
  repository: string;
  entry_points: PluginManifestEntry[];
  permissions: PluginPermission[];
  dependencies: Record<string, string>;
}

export interface PluginInfo {
  id: string;
  name: string;
  version: string;
  author: string;
  description: string;
  category: string;
  tags: string[];
  download_url: string;
  icon_url: string;
  screenshots: string[];
  rating: number;
  rating_count: number;
  installs: number;
  size_bytes: number;
  installed_size_bytes: number;
  dependencies: Record<string, string>;
  manifest?: PluginManifest | null;
  created_at: string;
  updated_at: string;
  installed: boolean;
  enabled: boolean;
  installed_version?: string | null;
  installed_at?: string | null;
}

export interface PluginInstallRequest {
  plugin_id: string;
  version?: string | null;
}

export interface PluginUninstallRequest {
  plugin_id: string;
  remove_data: boolean;
}

export interface PluginSearchRequest {
  query: string;
  category?: string | null;
  tags: string[];
  author?: string | null;
  sort_by: string;
  page: number;
  page_size: number;
}

export interface PluginReview {
  id: string;
  plugin_id: string;
  user_name: string;
  rating: number;
  title: string;
  body: string;
  created_at: string;
  updated_at?: string | null;
}

export interface PluginRateRequest {
  rating: number;
  title: string;
  body: string;
  user_name: string;
}

export interface PluginListResponse {
  plugins: PluginInfo[];
  total: number;
  page: number;
  page_size: number;
}

export interface PluginCategoriesResponse {
  categories: PluginCategory[];
  total: number;
}

export interface PluginReviewsResponse {
  reviews: PluginReview[];
  average_rating: number;
  total: number;
}

export interface PluginUpdateInfo {
  plugin_id: string;
  installed_version: string;
  latest_version: string;
  has_update: boolean;
  update_url: string;
}

export interface PluginUpdatesResponse {
  updates: PluginUpdateInfo[];
  total: number;
}

// ═══════════════════════════════════════════════════════════════════
// Mobile Adapter
// ═══════════════════════════════════════════════════════════════════

export interface MobileVoiceProfile {
  profile_id: string;
  name: string;
  preview_url: string;
  engine: string;
  language: string;
}

export interface MobileScene {
  id: string;
  order: number;
  text: string;
  voice_profile_id: string;
  start_time_ms: number;
  duration_ms: number;
  emotion?: string | null;
  speed: number;
}

export interface MobileProject {
  id: string;
  name: string;
  project_type: string;
  original_project_id: string;
  description: string;
  scenes: MobileScene[];
  voice_profiles: MobileVoiceProfile[];
  sample_rate: number;
  bit_depth: number;
  channels: number;
  total_duration_ms: number;
  file_size_bytes: number;
  created_at: string;
  updated_at: string;
  tags: string[];
}

export interface ExportMobileRequest {
  project_id: string;
  project_type: string;
  include_audio: boolean;
  include_previews: boolean;
  sample_rate: number;
  compression: string;
  bitrate_kbps: number;
}

export interface ImportMobileRequest {
  mobile_project: MobileProject;
  destination_project_type: string;
  restore_high_quality: boolean;
}

export interface MobileSyncStatus {
  project_id: string;
  mobile_project_id: string;
  last_synced_at?: string | null;
  desktop_version: number;
  mobile_version: number;
  has_conflicts: boolean;
  pending_items: number;
  status: string;
  error_message: string;
}

export interface QRCodeResponse {
  project_id: string;
  session_code: string;
  qr_data_url: string;
  expire_at: string;
  access_url: string;
}

export interface MobileConversionConfig {
  sample_rate: number;
  bit_depth: number;
  channels: number;
  audio_codec: string;
  bitrate_kbps: number;
  include_text: boolean;
  include_reference_audio: boolean;
  max_scene_count: number;
  strip_metadata: boolean;
}

export interface MobileProjectResponse {
  project: MobileProject;
}

export interface MobileSyncStatusResponse {
  status: MobileSyncStatus;
}

export interface MobileProjectsListResponse {
  projects: MobileProject[];
  total: number;
}
