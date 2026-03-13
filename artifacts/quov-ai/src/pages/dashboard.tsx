import { AppLayout } from "@/components/layout/app-layout";
import { Button, Card } from "@/components/ui-elements";
import { MessageSquarePlus, Copy, Users } from "lucide-react";
import { useCreateChat, useGetReferrals } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useState } from "react";

export default function Dashboard() {
  const createChat = useCreateChat();
  const [, setLocation] = useLocation();
  const { data: referrals } = useGetReferrals();
  const [copied, setCopied] = useState(false);

  const handleCreate = async () => {
    const chat = await createChat.mutateAsync({ data: { title: "New Conversation" } });
    setLocation(`/chat/${chat.id}`);
  };

  const copyReferral = () => {
    if (referrals?.referralCode) {
      navigator.clipboard.writeText(`https://quov.ai/signup?ref=${referrals.referralCode}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AppLayout>
      <div className="h-full flex flex-col p-6 lg:p-10 max-w-5xl mx-auto w-full overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="text-4xl font-display font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Select a chat from the sidebar or start a new analysis session.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="p-8 h-full flex flex-col items-center justify-center text-center bg-gradient-to-b from-card to-background border-primary/20 hover:border-primary/50 transition-colors">
              <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <MessageSquarePlus className="size-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">New Conversation</h2>
              <p className="text-muted-foreground mb-8 max-w-sm">Upload a screenshot of your chat to get an instant analysis and the perfect response.</p>
              <Button size="lg" onClick={handleCreate} isLoading={createChat.isPending} className="w-full sm:w-auto">
                Start Chatting
              </Button>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="p-8 h-full bg-card/40 border-white/5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 rounded-lg bg-accent/20 text-accent"><Users className="size-6" /></div>
                  <h2 className="text-xl font-bold text-white">Earn Free Credits</h2>
                </div>
                <p className="text-muted-foreground mb-6">
                  Invite your friends to Quov AI and earn 10 free credits for every person who signs up using your link.
                </p>
                <div className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-white/5 mb-4">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Your Referral Link</div>
                    <div className="font-mono text-white text-sm truncate max-w-[200px] sm:max-w-xs">
                      quov.ai/signup?ref={referrals?.referralCode || "..."}
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={copyReferral} className="shrink-0 gap-2">
                    <Copy className="size-4" />
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>
              </div>
              
              <div className="pt-6 border-t border-border flex justify-between items-center">
                <span className="text-sm font-medium text-muted-foreground">Total Referrals</span>
                <span className="text-2xl font-bold text-white">{referrals?.referralCount || 0}</span>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}
