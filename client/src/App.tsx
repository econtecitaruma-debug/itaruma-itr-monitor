import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import AdminImportacao from "./pages/AdminImportacao";
import ProdutorDetalhes from "./pages/ProdutorDetalhes";
import PropriedadeDetalhes from "./pages/PropriedadeDetalhes";
import BuscaDadosReais from "./pages/BuscaDadosReais";
import ComparacaoITRPDF from "./pages/ComparacaoITRPDF";
import Dashboard from "./pages/Dashboard";
import TesteSNCR from "./pages/TesteSNCR";
import { TesteProduoresReais } from "./pages/TesteProduoresReais";


function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/ "} component={Home} />
      <Route path={"/"} component={Home} />
      <Route path={"/produtor/:id"} component={ProdutorDetalhes} />
      <Route path={"/propriedade/:id"} component={PropriedadeDetalhes} />
      <Route path={"/admin/importacao"} component={AdminImportacao} />
      <Route path={"/busca-dados-reais"} component={BuscaDadosReais} />
      <Route path={"/comparacao-itr-pdf"} component={ComparacaoITRPDF} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/teste-sncr"} component={TesteSNCR} />
      <Route path={"/teste-produtores"} component={TesteProduoresReais} />

      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
