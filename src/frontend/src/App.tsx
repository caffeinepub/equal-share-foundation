import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CharityWebsite from "./components/CharityWebsite";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CharityWebsite />
      <Toaster richColors position="top-center" />
    </QueryClientProvider>
  );
}
