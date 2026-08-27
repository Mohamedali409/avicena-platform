import { DesignHeader } from "@/features/home/design/DesignHeader";
import { DesignFooter } from "@/features/home/design/DesignFooter";
import { DesignBackground } from "@/features/home/design/DesignBackground";
import { MobileBottomNav } from "@/components/public/MobileBottomNav";

// Shared shell for all public pages — the adopted design's header, footer,
// cream base, and fixed medical-icon background pattern, so every public page
// matches the home design. Page content sits above the pattern (z-10) on its
// own app styles; the header/footer carry their own `.home-design` scope.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DesignHeader />
      <div className="relative min-h-screen bg-[#F8F5EE]">
        <DesignBackground />
        <div className="relative z-10">{children}</div>
      </div>
      <DesignFooter />
      <MobileBottomNav />
    </>
  );
}
