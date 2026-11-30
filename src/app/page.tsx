import { AppHeader } from "@/components/app-header";
import { Workspace } from "@/components/workspace";

export default function Home() {
  return (
    <div className="flex flex-col min-h-dvh lg:h-dvh">
      <AppHeader />
      <Workspace />
    </div>
  );
}
