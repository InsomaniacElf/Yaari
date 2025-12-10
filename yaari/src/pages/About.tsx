import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Heart, Target, Users, Sparkles } from "lucide-react";
import yaariLogo from "@/assets/yaari-logo.svg";

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-accent/20 to-secondary/30">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex items-center justify-between border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <img src={yaariLogo} alt="Yaari" className="h-10 w-10" />
          <span className="text-2xl font-bold text-primary">Yaari</span>
        </div>
        <nav className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/')}>Home</Button>
          <Button onClick={() => navigate('/auth')}>Get Started</Button>
        </nav>
      </header>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            About <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Yaari</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Your trusted companion in the journey to healthier, happier skin.
          </p>
        </div>

        {/* Mission Cards */}
        <div className="grid md:grid-cols-3 gap-8 mt-16 max-w-6xl mx-auto">
          <div className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
              <Heart className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-xl mb-3">Our Mission</h3>
            <p className="text-muted-foreground">
              To empower everyone with the tools and knowledge to make informed decisions about their skincare routine.
            </p>
          </div>

          <div className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
              <Target className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-xl mb-3">Our Vision</h3>
            <p className="text-muted-foreground">
              A world where skincare is personalized, accessible, and backed by AI-powered insights for everyone.
            </p>
          </div>

          <div className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
              <Users className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-xl mb-3">Our Team</h3>
            <p className="text-muted-foreground">
              A passionate team of developers, designers, and skincare enthusiasts dedicated to your skin health.
            </p>
          </div>
        </div>

        {/* FAQ Section with Accordion */}
        <div className="max-w-3xl mx-auto mt-20">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Sparkles className="h-4 w-4" />
              Frequently Asked Questions
            </div>
            <h2 className="text-4xl font-bold">Got Questions?</h2>
            <p className="text-muted-foreground mt-4">Find answers to common questions about Yaari</p>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-left hover:text-primary">
                  What is Yaari and how does it work?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Yaari is an AI-powered skincare management app that helps you track your products, 
                  manage routines, and analyze ingredients. Simply add your products, create routines, 
                  and let our AI guide you to healthier skin.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2">
                <AccordionTrigger className="text-left hover:text-primary">
                  Is my skincare data secure and private?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Absolutely! We use industry-standard encryption and security practices. Your data 
                  is stored securely and never shared with third parties without your explicit consent.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3">
                <AccordionTrigger className="text-left hover:text-primary">
                  Can I use Yaari offline?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  While some features require an internet connection (like AI analysis and barcode scanning), 
                  you can view your inventory and routines offline. Changes will sync when you're back online.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4">
                <AccordionTrigger className="text-left hover:text-primary">
                  How accurate is the ingredient analysis?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Our AI is powered by advanced models trained on extensive skincare databases. 
                  While highly accurate, we always recommend consulting with a dermatologist for 
                  specific skin concerns or conditions.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5">
                <AccordionTrigger className="text-left hover:text-primary">
                  Is Yaari free to use?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Yes! Yaari offers a comprehensive free tier with all core features. Premium features 
                  for advanced analytics and unlimited AI analysis are available with our subscription plans.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6">
                <AccordionTrigger className="text-left hover:text-primary">
                  Can I export or share my routines?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Yes! You can export your routines as images, PDFs, or shareable links. 
                  This makes it easy to share with friends, dermatologists, or keep as backup records.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-4xl mx-auto mt-20 text-center bg-gradient-to-r from-primary/10 via-accent/10 to-secondary/10 rounded-3xl p-12 border border-primary/20">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Transform Your Skincare?
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Join thousands of users who trust Yaari for their skincare journey.
          </p>
          <Button size="lg" onClick={() => navigate('/auth')} className="text-lg px-8">
            Get Started Today
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>© 2024 Yaari. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default About;
