import * as React from "react";
import { useLocation, useNavigate, Outlet } from "react-router-dom";
import { BottomNav } from "@/components/BottomNav";
import { ActivePianoProvider } from "@/hooks/useActivePiano";
import { cn } from "@/lib/utils";

const PATH_TO_TAB: Record<string, string> = {
  "/accordage": "accordage",
  "/piano": "piano",
  "/commandes": "commandes",
  "/reglages": "reglages",
};

export default function Index() {
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab = PATH_TO_TAB[location.pathname] || "accordage";

  const handleTabChange = (path: string) => {
    navigate(path);
  };

  return (
    <ActivePianoProvider>
      <div className="app-stage">
        <div className="app-frame">
          <div className="lg-bg" aria-hidden="true"><i /><i /><i /></div>
          <main className="app-scroll">
            <Outlet />
          </main>
          <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      </div>
    </ActivePianoProvider>
  );
}