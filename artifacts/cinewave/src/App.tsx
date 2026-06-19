import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Browse from "@/pages/browse";
import Search from "@/pages/search";
import MovieDetail from "@/pages/movie";
import Watch from "@/pages/watch";
import Watchlist from "@/pages/watchlist";
import History from "@/pages/history";
import Profile from "@/pages/profile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function WatchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function DefaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <DefaultLayout><Home /></DefaultLayout>
      </Route>
      <Route path="/browse">
        <DefaultLayout><Browse /></DefaultLayout>
      </Route>
      <Route path="/search">
        <DefaultLayout><Search /></DefaultLayout>
      </Route>
      <Route path="/movie/:id">
        <DefaultLayout><MovieDetail /></DefaultLayout>
      </Route>
      <Route path="/watch/:id">
        <WatchLayout><Watch /></WatchLayout>
      </Route>
      <Route path="/watchlist">
        <DefaultLayout><Watchlist /></DefaultLayout>
      </Route>
      <Route path="/history">
        <DefaultLayout><History /></DefaultLayout>
      </Route>
      <Route path="/profile">
        <DefaultLayout><Profile /></DefaultLayout>
      </Route>
      <Route>
        <DefaultLayout><NotFound /></DefaultLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
