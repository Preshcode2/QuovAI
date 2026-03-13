import { Link } from "wouter";
import { Button, Card, Badge } from "@/components/ui-elements";
import { motion } from "framer-motion";
import { MessageSquareHeart, Zap, Upload, Shield, ChevronRight, Check } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden relative">
      {/* Background Hero Image & Gradients */}
      <div className="absolute top-0 left-0 w-full h-[800px] overflow-hidden -z-10">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
          alt="Abstract dark background" 
          className="w-full h-full object-cover opacity-40 mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/80 to-background" />
      </div>

      <nav className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}images/app-logo.png`} alt="Logo" className="size-10 object-contain" />
          <span className="font-display font-bold text-2xl tracking-tight text-white">Quov AI</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors">Sign In</Link>
          <Link href="/signup">
            <Button size="sm" className="rounded-full px-6">Get Started</Button>
          </Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-20 pb-32 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Badge variant="default" className="mb-8 px-4 py-1.5 text-sm rounded-full backdrop-blur-md bg-primary/10">
              <SparklesIcon className="size-4 mr-2" />
              The #1 AI Dating Assistant
            </Badge>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-bold leading-tight tracking-tighter mb-6 text-white"
          >
            Never run out of <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary animate-pulse">things to say.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Upload screenshots of your chats. Our AI cascade model instantly analyzes interest levels, calculates flirt scores, and gives you the perfect witty or charming reply to seal the deal.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto gap-2 group">
                Start Chatting Free
                <ChevronRight className="size-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="w-full sm:w-auto backdrop-blur-sm bg-white/5">
              View Demo
            </Button>
          </motion.div>
        </div>

        {/* Features Grid */}
        <div className="mt-40 grid md:grid-cols-3 gap-8">
          {[
            { icon: Upload, title: "Screenshot OCR", desc: "Upload dating app screenshots. We instantly read the conversation context." },
            { icon: Zap, title: "Cascade AI Models", desc: "Powered by advanced OpenRouter models working together for hyper-accurate responses." },
            { icon: MessageSquareHeart, title: "Tone Selectors", desc: "Choose your vibe: Charmer, Witty, or Closer. Be yourself, but better." }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            >
              <Card className="p-8 h-full bg-card/40 hover:bg-card/60 transition-colors border-white/5 hover:border-primary/30">
                <div className="size-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6 border border-primary/30">
                  <feature.icon className="size-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Pricing */}
        <div className="mt-40 mb-20 text-center">
          <h2 className="text-4xl font-display font-bold text-white mb-4">Choose Your Edge</h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-16">Simple, transparent pricing. Cancel anytime.</p>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
            {/* Free */}
            <Card className="p-8 bg-card/50 border-white/10">
              <h3 className="text-2xl font-bold text-white mb-2">Free</h3>
              <p className="text-muted-foreground text-sm mb-6">Test the waters.</p>
              <div className="mb-8"><span className="text-4xl font-bold text-white">$0</span><span className="text-muted-foreground">/mo</span></div>
              <ul className="space-y-4 mb-8">
                {["3 credits per day", "Standard AI model", "Basic OCR"].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-muted-foreground"><Check className="size-5 text-emerald-500" />{f}</li>
                ))}
              </ul>
              <Button variant="outline" className="w-full">Get Free</Button>
            </Card>

            {/* Pro */}
            <Card className="p-8 bg-gradient-to-b from-card to-background border-primary/50 relative transform md:-translate-y-4 shadow-2xl shadow-primary/20">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <Badge variant="default" className="px-3 py-1">Most Popular</Badge>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
              <p className="text-muted-foreground text-sm mb-6">Unlimited rizz.</p>
              <div className="mb-8"><span className="text-4xl font-bold text-white">$15</span><span className="text-muted-foreground">/mo</span></div>
              <ul className="space-y-4 mb-8">
                {["Unlimited credits", "Premium Cascade AI", "Advanced OCR + Analysis", "Priority Support"].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-white"><Check className="size-5 text-primary" />{f}</li>
                ))}
              </ul>
              <Button className="w-full">Upgrade to Pro</Button>
            </Card>

            {/* Plus */}
            <Card className="p-8 bg-card/50 border-white/10">
              <h3 className="text-2xl font-bold text-white mb-2">Plus</h3>
              <p className="text-muted-foreground text-sm mb-6">For regular users.</p>
              <div className="mb-8"><span className="text-4xl font-bold text-white">$8</span><span className="text-muted-foreground">/mo</span></div>
              <ul className="space-y-4 mb-8">
                {["20 credits per day", "Standard AI model", "Advanced OCR"].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-muted-foreground"><Check className="size-5 text-emerald-500" />{f}</li>
                ))}
              </ul>
              <Button variant="outline" className="w-full">Get Plus</Button>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function SparklesIcon(props: any) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>
    </svg>
  );
}
