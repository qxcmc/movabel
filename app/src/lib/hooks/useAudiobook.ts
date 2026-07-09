import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type {
  AudiobookChapterCreate,
  AudiobookChapterUpdate,
  AudiobookCharacterCreate,
  AudiobookCharacterUpdate,
  AudiobookProjectCreate,
  AudiobookProjectUpdate,
} from '@/lib/api/types';

export function useAudiobookProjects() {
  return useQuery({
    queryKey: ['audiobook-projects'],
    queryFn: () => apiClient.listAudiobookProjects(),
  });
}

export function useAudiobookProject(projectId: string | null) {
  return useQuery({
    queryKey: ['audiobook-projects', projectId],
    queryFn: () => apiClient.getAudiobookProject(projectId!),
    enabled: !!projectId,
  });
}

export function useCreateAudiobookProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AudiobookProjectCreate) =>
      apiClient.createAudiobookProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audiobook-projects'] });
    },
  });
}

export function useUpdateAudiobookProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: AudiobookProjectUpdate;
    }) => apiClient.updateAudiobookProject(projectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['audiobook-projects'] });
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', variables.projectId],
      });
    },
  });
}

export function useDeleteAudiobookProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) =>
      apiClient.deleteAudiobookProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audiobook-projects'] });
    },
  });
}

export function useAddAudiobookChapter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: AudiobookChapterCreate;
    }) => apiClient.addAudiobookChapter(projectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', variables.projectId],
      });
    },
  });
}

export function useUpdateAudiobookChapter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      chapterId,
      data,
    }: {
      projectId: string;
      chapterId: string;
      data: AudiobookChapterUpdate;
    }) => apiClient.updateAudiobookChapter(projectId, chapterId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', variables.projectId],
      });
    },
  });
}

export function useDeleteAudiobookChapter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      chapterId,
    }: {
      projectId: string;
      chapterId: string;
    }) => apiClient.deleteAudiobookChapter(projectId, chapterId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', variables.projectId],
      });
    },
  });
}

export function useAddAudiobookCharacter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: AudiobookCharacterCreate;
    }) => apiClient.addAudiobookCharacter(projectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', variables.projectId],
      });
    },
  });
}

export function useUpdateAudiobookCharacter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      characterId,
      data,
    }: {
      projectId: string;
      characterId: string;
      data: AudiobookCharacterUpdate;
    }) => apiClient.updateAudiobookCharacter(projectId, characterId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', variables.projectId],
      });
    },
  });
}

export function useDeleteAudiobookCharacter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      characterId,
    }: {
      projectId: string;
      characterId: string;
    }) => apiClient.deleteAudiobookCharacter(projectId, characterId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['audiobook-projects', variables.projectId],
      });
    },
  });
}
