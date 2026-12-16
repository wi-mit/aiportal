import { AiDeploymentsProvider } from "@/components/main/ai-models/deployments/hooks/use-ai-deployments-store";
import { NotebooksProvider } from "@/components/main/ai-models/notebooks/hooks/use-notebooks-store";
import { ProjectsProvider } from "@/components/main/ai-models/projects/hooks/use-projects-store";

export default function AiModelsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AiDeploymentsProvider>
      <ProjectsProvider>
        <NotebooksProvider>{children}</NotebooksProvider>
      </ProjectsProvider>
    </AiDeploymentsProvider>
  );
}
