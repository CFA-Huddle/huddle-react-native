import { moduleService } from "@/api/services/moduleService";
import { useLocationContext } from "@/context/LocationContext";
import { UpdateTaskRequest } from "@/types/Modules";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type UpdateTaskParams = {
  moduleId: string;
  taskId: string;
  payload: UpdateTaskRequest;
};

export function useUpdateTask() {
  const queryClient = useQueryClient();
  const { selectedLocation } = useLocationContext();

  return useMutation({
    mutationFn: ({ moduleId, taskId, payload }: UpdateTaskParams) => {
      if (!selectedLocation) {
        return Promise.reject(new Error("No location selected"));
      }
      return moduleService.updateTask(
        selectedLocation,
        moduleId,
        taskId,
        payload,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["training-modules"],
      });
    },
  });
}
