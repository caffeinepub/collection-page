import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CollectionItem, Service } from "../backend";
import { useActor } from "./useActor";

export function useGetServices() {
  const { actor, isFetching } = useActor();
  return useQuery<Service[]>({
    queryKey: ["services"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getServices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCollectionItems() {
  const { actor, isFetching } = useActor();
  return useQuery<CollectionItem[]>({
    queryKey: ["collectionItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCollectionItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddService() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (service: Omit<Service, "id" | "order">) => {
      if (!actor) throw new Error("Not connected");
      return actor.addService({ ...service, id: 0n, order: 0n });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useUpdateService() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (service: Service) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateService(service);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useDeleteService() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteService(id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useAddCollectionItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item: Omit<CollectionItem, "id" | "order">) => {
      if (!actor) throw new Error("Not connected");
      return actor.addCollectionItem({ ...item, id: 0n, order: 0n });
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["collectionItems"] }),
  });
}

export function useUpdateCollectionItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item: CollectionItem) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateCollectionItem(item);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["collectionItems"] }),
  });
}

export function useDeleteCollectionItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteCollectionItem(id);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["collectionItems"] }),
  });
}
