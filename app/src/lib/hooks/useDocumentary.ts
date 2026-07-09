import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type {
  DocumentaryProjectCreate,
  DocumentaryProjectUpdate,
  DocumentarySceneCreate,
  DocumentarySceneUpdate,
} from '@/lib/api/types';

export function useDocumentaryProjects() {
  return useQuery({
    queryKey: ['documentary-projects'],
    queryFn: () => apiClient.listDocumentaryProjects(),
  });
}

export function useDocumentaryProject(projectId: string | null) {
  return useQuery({
    queryKey: ['documentary-projects', projectId],
    queryFn: () => apiClient.getDocumentaryProject(projectId!),
    enabled: !!projectId,
  });
}

export function useCreateDocumentaryProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: DocumentaryProjectCreate) =>
      apiClient.createDocumentaryProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentary-projects'] });
    },
  });
}

export function useUpdateDocumentaryProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: DocumentaryProjectUpdate;
    }) => apiClient.updateDocumentaryProject(projectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['documentary-projects'] });
      queryClient.invalidateQueries({
        queryKey: ['documentary-projects', variables.projectId],
      });
    },
  });
}

export function useDeleteDocumentaryProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) =>
      apiClient.deleteDocumentaryProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentary-projects'] });
    },
  });
}

export function useAddDocumentaryScene() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: DocumentarySceneCreate;
    }) => apiClient.addDocumentaryScene(projectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['documentary-projects', variables.projectId],
      });
    },
  });
}

export function useUpdateDocumentaryScene() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      sceneId,
      data,
    }: {
      projectId: string;
      sceneId: string;
      data: DocumentarySceneUpdate;
    }) => apiClient.updateDocumentaryScene(projectId, sceneId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['documentary-projects', variables.projectId],
      });
    },
  });
}

export function useDeleteDocumentaryScene() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      sceneId,
    }: {
      projectId: string;
      sceneId: string;
    }) => apiClient.deleteDocumentaryScene(projectId, sceneId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['documentary-projects', variables.projectId],
      });
    },
  });
}
