import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import AuthPage from "@/pages/auth";
import IncomePage from "@/pages/income";
import WithdrawPage from "@/pages/withdraw";
import AdminAuthPage from "@/pages/admin-auth";
import AdminDashboard from "@/pages/admin-dashboard";
import { useEffect, useState } from "react";

function ProtectedDashboard() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    const isAuth = localStorage.getItem("isAuthenticated") === "true";
    if (!isAuth) {
      setLocation("/auth");
    }
  }, [setLocation]);
  
  const isAuth = localStorage.getItem("isAuthenticated") === "true";
  return isAuth ? <Dashboard /> : null;
}

function ProtectedIncome() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    const isAuth = localStorage.getItem("isAuthenticated") === "true";
    if (!isAuth) {
      setLocation("/auth");
    }
  }, [setLocation]);
  
  const isAuth = localStorage.getItem("isAuthenticated") === "true";
  return isAuth ? <IncomePage /> : null;
}

function ProtectedWithdraw() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    const isAuth = localStorage.getItem("isAuthenticated") === "true";
    if (!isAuth) {
      setLocation("/auth");
    }
  }, [setLocation]);
  
  const isAuth = localStorage.getItem("isAuthenticated") === "true";
  return isAuth ? <WithdrawPage /> : null;
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/admin" component={AdminAuthPage} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/" component={ProtectedDashboard} />
      <Route path="/income" component={ProtectedIncome} />
      <Route path="/withdraw" component={ProtectedWithdraw} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
