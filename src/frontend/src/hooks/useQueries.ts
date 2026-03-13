import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useGetTotalPledgeCount() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["totalPledgeCount"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getTotalPledgeCount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitDonationPledge() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      donorName,
      amount,
      message,
    }: {
      donorName: string;
      amount: bigint;
      message: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.submitDonationPledge(donorName, amount, message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["totalPledgeCount"] });
    },
  });
}
