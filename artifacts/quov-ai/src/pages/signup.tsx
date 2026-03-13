import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button, Input, Card } from "@/components/ui-elements";
import { useSignup } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { Mail, Lock, AlertCircle } from "lucide-react";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const signup = useSignup();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signup.mutateAsync({ email, password });
      setLocation("/dashboard");
    } catch (err) {}
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 w-full h-full -z-10 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-accent/10 via-background to-background" />
      
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="w-full max-w-md">
        <div className="text-center mb-10">
          <img src={`${import.meta.env.BASE_URL}images/app-logo.png`} alt="Logo" className="size-16 object-contain mx-auto mb-6" />
          <h1 className="text-3xl font-display font-bold text-white mb-2">Create an account</h1>
          <p className="text-muted-foreground">Start your journey with Quov AI</p>
        </div>

        <Card className="p-8 backdrop-blur-2xl bg-card/60">
          <form onSubmit={handleSubmit} className="space-y-5">
            {signup.isError && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center gap-3 text-destructive text-sm">
                <AlertCircle className="size-4 shrink-0" />
                {signup.error?.message || "Signup failed"}
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white/80 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                <Input 
                  type="email" 
                  required 
                  placeholder="name@example.com"
                  className="pl-11 bg-black/40 border-white/10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white/80 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                <Input 
                  type="password" 
                  required 
                  placeholder="Create a secure password"
                  className="pl-11 bg-black/40 border-white/10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                />
              </div>
            </div>

            <Button type="submit" className="w-full mt-4" isLoading={signup.isPending}>
              Create Account
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account? <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
