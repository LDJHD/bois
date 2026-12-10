import { Logo } from "@/components/ui/Logo";
import { NotFoundContent } from "@/components/layout/NotFoundContent";

export const metadata = {
  title: "Page introuvable",
};

export default function RootNotFound() {
  return (
    <main className="min-h-screen bg-ivory">
      <div className="container-page py-5">
        <Logo />
      </div>
      <NotFoundContent standalone />
    </main>
  );
}
