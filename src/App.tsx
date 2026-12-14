import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import Index from "./pages/Index";
import Accordage from "./pages/Accordage";
import Piano from "./pages/Piano";
import Commandes from "./pages/Commandes";
import Reglages from "./pages/Reglages";
import NotFound from "./pages/NotFound";
import { piService } from "@/lib/piService";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Démarrage : déconnecté par défaut. La simulation se lance depuis Réglages > Connexion.
    const onHide = () => {
      // Sécurité : arrête le jog moteur quand l'app passe en arrière-plan
      if (document.visibilityState === 'hidden') piService.send('motor.jog', { direction: 'stop' });
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />}>
              <Route path="accordage" element={<Accordage />} />
              <Route path="piano" element={<Piano />} />
              <Route path="commandes" element={<Commandes />} />
              <Route path="reglages" element={<Reglages />} />
              <Route index element={<Accordage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
