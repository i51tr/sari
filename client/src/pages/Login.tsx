import { Zap, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Login() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 bg-secondary border-r border-border relative overflow-hidden">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded bg-primary flex items-center justify-center">
              <Zap className="w-6 h-6 text-background fill-current" />
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground tracking-widest">SARI</h1>
          </div>
          
          <h2 className="text-5xl font-display font-bold text-foreground leading-tight mb-6">
            Intelligent Electrical <br />
            <span className="text-primary">Safety Systems</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
            Real-time monitoring, AI-driven hazard detection, and instant alerting for safer electrical infrastructure.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-8">
          <div className="flex items-start gap-4">
             <div className="p-2 rounded bg-emerald-500/10 text-emerald-500">
               <ShieldCheck className="w-6 h-6" />
             </div>
             <div>
               <h3 className="font-bold text-foreground">AI Detection</h3>
               <p className="text-sm text-muted-foreground mt-1">Predictive analysis prevents accidents before they happen.</p>
             </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">Access Dashboard</h2>
            <p className="text-sm text-muted-foreground mt-2">Sign in to view real-time diagnostics</p>
          </div>

          <div className="grid gap-4">
            <div className="bg-card p-6 rounded-xl border border-border shadow-lg">
              <p className="text-sm text-muted-foreground mb-6 text-center">
                Use your organization credentials to access the secure monitoring environment.
              </p>
              
              <a 
                href="/api/login"
                className="w-full flex items-center justify-center gap-3 bg-primary text-primary-foreground font-semibold py-3 px-4 rounded-lg hover:bg-primary/90 hover:-translate-y-0.5 transition-all shadow-lg shadow-primary/20"
              >
                Sign In with Replit
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
