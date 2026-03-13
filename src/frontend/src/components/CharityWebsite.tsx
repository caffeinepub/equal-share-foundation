import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  ChevronDown,
  Copy,
  Globe,
  Heart,
  Loader2,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Shield,
  Star,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useGetTotalPledgeCount,
  useSubmitDonationPledge,
} from "../hooks/useQueries";

// ─── Counter Hook ────────────────────────────────────────────────────────────
function useCounter(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const ease = 1 - (1 - progress) ** 3;
      setCount(Math.floor(ease * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

// ─── Impact Counter Card ─────────────────────────────────────────────────────
function CounterCard({
  label,
  urduLabel,
  target,
  suffix,
  icon: Icon,
  started,
}: {
  label: string;
  urduLabel: string;
  target: number;
  suffix?: string;
  icon: React.ElementType;
  started: boolean;
}) {
  const count = useCounter(target, 2200, started);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20"
    >
      <div className="w-14 h-14 rounded-full bg-gold-400/20 flex items-center justify-center">
        <Icon className="w-7 h-7 text-gold-300" />
      </div>
      <div className="text-4xl font-bold font-display text-white">
        {count.toLocaleString()}
        {suffix}
      </div>
      <div className="text-center">
        <p className="text-white/90 font-semibold text-sm">{label}</p>
        <p className="urdu text-white/80 text-xs mt-1">{urduLabel}</p>
      </div>
    </motion.div>
  );
}

// ─── Cause Card ───────────────────────────────────────────────────────────────
function CauseCard({
  image,
  urduTitle,
  englishTitle,
  description,
  urduDesc,
  icon: Icon,
  index,
}: {
  image: string;
  urduTitle: string;
  englishTitle: string;
  description: string;
  urduDesc: string;
  icon: React.ElementType;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="card-hover"
    >
      <Card className="overflow-hidden border-0 shadow-card rounded-2xl">
        <div className="relative h-48 overflow-hidden">
          <img
            src={image}
            alt={englishTitle}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/70 to-transparent" />
          <div className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-gold-400/90 flex items-center justify-center">
            <Icon className="w-5 h-5 text-forest-900" />
          </div>
        </div>
        <CardContent className="p-5">
          <p className="urdu text-forest-700 text-base font-semibold mb-1">
            {urduTitle}
          </p>
          <h3 className="font-display text-forest-800 font-bold text-lg mb-2">
            {englishTitle}
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {description}
          </p>
          <p className="urdu text-muted-foreground text-xs mt-2">{urduDesc}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CharityWebsite() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [copied, setCopied] = useState(false);
  const [counterStarted, setCounterStarted] = useState(false);
  const impactRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({ name: "", amount: "", message: "" });
  const [formErrors, setFormErrors] = useState({ name: "", amount: "" });

  const { data: pledgeCount } = useGetTotalPledgeCount();
  const submitPledge = useSubmitDonationPledge();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setCounterStarted(true);
      },
      { threshold: 0.3 },
    );
    if (impactRef.current) observer.observe(impactRef.current);
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  const copyNumber = async () => {
    await navigator.clipboard.writeText("03048100500");
    setCopied(true);
    toast.success("Number copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const validateForm = () => {
    const errors = { name: "", amount: "" };
    if (!form.name.trim()) errors.name = "Name is required / نام ضروری ہے";
    if (
      !form.amount ||
      Number.isNaN(Number(form.amount)) ||
      Number(form.amount) <= 0
    )
      errors.amount = "Enter valid amount / صحیح رقم درج کریں";
    setFormErrors(errors);
    return !errors.name && !errors.amount;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      await submitPledge.mutateAsync({
        donorName: form.name.trim(),
        amount: BigInt(Math.floor(Number(form.amount))),
        message: form.message.trim(),
      });
      toast.success(
        "Pledge submitted! Shukriya! / شکریہ! آپ کا عہد ثبت ہو گیا",
      );
      setForm({ name: "", amount: "", message: "" });
    } catch {
      toast.error("Error submitting pledge. Please try again.");
    }
  };

  const navLinks = [
    { label: "Home / گھر", id: "home" },
    { label: "About / ہمارے بارے میں", id: "about" },
    { label: "Causes / مقاصد", id: "causes" },
    { label: "Donate / عطیہ", id: "donate" },
    { label: "Contact / رابطہ", id: "contact" },
  ];

  const causes = [
    {
      image: "/assets/generated/cause-children.dim_400x250.jpg",
      urduTitle: "بچوں کی مدد",
      englishTitle: "Children Support",
      description:
        "Providing education, nutrition, and care for underprivileged children across Pakistan.",
      urduDesc: "پاکستان میں محروم بچوں کو تعلیم، غذا اور دیکھ بھال فراہم کرنا",
      icon: BookOpen,
    },
    {
      image: "/assets/generated/cause-elderly.dim_400x250.jpg",
      urduTitle: "بزرگوں کی دیکھ بھال",
      englishTitle: "Elderly Care",
      description:
        "Supporting elderly individuals with healthcare, meals, and companionship.",
      urduDesc: "بزرگ افراد کو صحت، کھانا اور ساتھ فراہم کرنا",
      icon: Heart,
    },
    {
      image: "/assets/generated/cause-families.dim_400x250.jpg",
      urduTitle: "غریب خاندان",
      englishTitle: "Poor Families",
      description:
        "Distributing food rations, clothing, and essential supplies to families in need.",
      urduDesc: "ضرورت مند خاندانوں کو راشن، کپڑے اور ضروری سامان فراہم کرنا",
      icon: Users,
    },
    {
      image: "/assets/generated/cause-justice.dim_400x250.jpg",
      urduTitle: "مظلوم کی آواز",
      englishTitle: "Voice for Oppressed",
      description:
        "Advocating for justice and supporting the oppressed and marginalized.",
      urduDesc: "انصاف کے لیے آواز اٹھانا اور مظلوموں کی مدد کرنا",
      icon: Shield,
    },
  ];

  const impactStats = [
    {
      label: "Families Helped",
      urduLabel: "خاندانوں کی مدد",
      target: 1240,
      icon: Users,
    },
    {
      label: "Children Supported",
      urduLabel: "بچوں کی مدد",
      target: 3800,
      icon: Heart,
    },
    { label: "Volunteers", urduLabel: "رضاکار", target: 320, icon: Star },
    {
      label: "Years of Service",
      urduLabel: "خدمت کے سال",
      target: 8,
      suffix: "+",
      icon: Globe,
    },
  ];

  return (
    <div className="min-h-screen bg-background font-body pattern-bg">
      {/* ─── Navbar ─────────────────────────────────────────────────────── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-card"
            : "bg-transparent"
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => scrollTo("home")}
            className="flex items-center gap-3"
            data-ocid="nav.link"
          >
            <img
              src="/assets/generated/logo-transparent.dim_300x300.png"
              alt="Equal Share Foundation"
              className="w-10 h-10 object-contain"
            />
            <div className="flex flex-col">
              <span
                className={`font-display font-bold text-sm leading-tight ${
                  scrolled ? "text-forest-800" : "text-white text-shadow-hero"
                }`}
              >
                Equal Share Foundation
              </span>
              <span
                className={`urdu text-xs leading-tight ${
                  scrolled ? "text-forest-600" : "text-white/90"
                }`}
              >
                مساوی حصہ فاؤنڈیشن
              </span>
            </div>
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                type="button"
                key={link.id}
                onClick={() => scrollTo(link.id)}
                data-ocid="nav.link"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-forest-600/10 ${
                  scrolled
                    ? "text-forest-700 hover:text-forest-600"
                    : "text-white hover:text-gold-300"
                }`}
              >
                {link.label}
              </button>
            ))}
            <Button
              onClick={() => scrollTo("donate")}
              size="sm"
              data-ocid="nav.primary_button"
              className="ml-3 bg-forest-600 hover:bg-forest-700 text-white shadow-green"
            >
              Donate Now
            </Button>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className={`md:hidden p-2 rounded-lg ${
              scrolled ? "text-forest-700" : "text-white"
            }`}
            onClick={() => setMobileOpen(!mobileOpen)}
            data-ocid="nav.toggle"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </nav>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t border-border shadow-card"
            >
              <div className="px-4 py-3 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <button
                    type="button"
                    key={link.id}
                    onClick={() => scrollTo(link.id)}
                    data-ocid="nav.link"
                    className="text-left px-4 py-2.5 rounded-lg text-sm font-medium text-forest-700 hover:bg-forest-50 transition-colors"
                  >
                    {link.label}
                  </button>
                ))}
                <Button
                  onClick={() => scrollTo("donate")}
                  data-ocid="nav.primary_button"
                  className="mt-2 bg-forest-600 hover:bg-forest-700 text-white"
                >
                  Donate Now / ابھی عطیہ دیں
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ─── Hero Section ────────────────────────────────────────────────── */}
      <section
        id="home"
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-banner.dim_1200x500.jpg')",
          }}
        />
        <div className="absolute inset-0 gradient-hero" />

        {/* Decorative floating circles */}
        <div className="absolute top-20 right-10 w-64 h-64 rounded-full bg-gold-400/10 blur-3xl animate-float" />
        <div
          className="absolute bottom-20 left-10 w-80 h-80 rounded-full bg-forest-400/10 blur-3xl animate-float"
          style={{ animationDelay: "2s" }}
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-400/20 border border-gold-400/40 mb-6">
              <Heart className="w-4 h-4 text-gold-300" />
              <span className="text-gold-300 text-sm font-medium">
                مساوی حصہ فاؤنڈیشن
              </span>
            </div>

            <h1 className="urdu text-3xl md:text-5xl font-bold text-white text-shadow-hero leading-loose mb-4">
              ہر انسان کی مدد کرنا ہمارا فرض ہے
            </h1>
            <h2 className="font-display text-xl md:text-3xl text-white/90 text-shadow-hero font-semibold mb-6">
              It is our duty to help every human being
            </h2>
            <p className="text-white/80 text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
              Equal Share Foundation is dedicated to uplifting children, the
              elderly, oppressed and poor families across Pakistan. Together,
              every rupee makes a difference.
            </p>
            <p className="urdu text-white/75 text-sm md:text-base max-w-xl mx-auto mb-10">
              مل کر ہم بچوں، بزرگوں، مظلوموں اور غریبوں کی زندگیاں بدل سکتے ہیں
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => scrollTo("donate")}
                data-ocid="hero.primary_button"
                className="bg-gold-400 hover:bg-gold-500 text-forest-900 font-bold shadow-gold text-base px-8"
              >
                <Heart className="w-5 h-5 mr-2" />
                ابھی Donate کریں / Donate Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => scrollTo("about")}
                data-ocid="hero.secondary_button"
                className="border-white/50 text-white hover:bg-white/10 hover:text-white text-base px-8"
              >
                Learn More
                <ChevronDown className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <ChevronDown className="w-6 h-6 text-white/60" />
        </motion.div>
      </section>

      {/* ─── About Section ───────────────────────────────────────────────── */}
      <section id="about" className="py-20 gradient-section">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-forest-100 text-forest-600 text-sm font-semibold mb-3">
              About Us / ہمارے بارے میں
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-forest-800 mb-3">
              Equal Share Foundation
            </h2>
            <div className="w-16 h-1 bg-gold-400 mx-auto rounded-full" />
          </motion.div>

          <div className="grid md:grid-cols-2 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <h3 className="font-display text-2xl font-bold text-forest-800 mb-4">
                Our Mission
              </h3>
              <p className="text-foreground/80 leading-relaxed mb-4">
                Equal Share Foundation was born from the belief that every human
                being deserves dignity and support. We work tirelessly to reach
                those who are forgotten — the children without education, the
                elderly without care, the families without food, and the
                oppressed without a voice.
              </p>
              <p className="text-foreground/80 leading-relaxed mb-6">
                Your donation creates direct impact. Whether it's a school bag
                for a child, a meal for an elderly person, or justice for the
                oppressed — every rupee you give becomes a lifeline.
              </p>
              <div className="flex flex-wrap gap-3">
                {[
                  "Children 🧒",
                  "Elderly 👴",
                  "Poor Families 🏠",
                  "Oppressed ✊",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 bg-forest-50 text-forest-700 rounded-full text-sm font-medium border border-forest-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="text-right"
            >
              <h3 className="urdu text-2xl font-bold text-forest-800 mb-4">
                ہمارا مشن
              </h3>
              <p className="urdu text-foreground/80 leading-relaxed mb-4">
                مساوی حصہ فاؤنڈیشن اس یقین سے قائم ہوئی کہ ہر انسان عزت اور مدد
                کا حقدار ہے۔ ہم ان لوگوں تک پہنچنے کی کوشش کرتے ہیں جنہیں بھلا
                دیا گیا ہے۔
              </p>
              <p className="urdu text-foreground/80 leading-relaxed mb-6">
                آپ کا عطیہ براہ راست اثر ڈالتا ہے۔ چاہے وہ کسی بچے کا اسکول بیگ
                ہو، بزرگ کا کھانا ہو، یا مظلوم کے لیے انصاف — آپ کا ہر روپیہ ایک
                زندگی بن جاتا ہے۔
              </p>
              <div className="flex flex-wrap gap-3 justify-end">
                {["بچے", "بزرگ", "غریب خاندان", "مظلوم"].map((tag) => (
                  <span
                    key={tag}
                    className="urdu px-3 py-1.5 bg-forest-50 text-forest-700 rounded-full text-sm font-medium border border-forest-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── Causes Section ──────────────────────────────────────────────── */}
      <section id="causes" className="py-20 bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-forest-100 text-forest-600 text-sm font-semibold mb-3">
              Our Causes / ہمارے مقاصد
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-forest-800 mb-2">
              We Work For
            </h2>
            <p className="urdu text-forest-600 text-lg">
              ہم کن کے لیے کام کرتے ہیں
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {causes.map((cause, i) => (
              <CauseCard key={cause.englishTitle} {...cause} index={i} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Button
              onClick={() => scrollTo("donate")}
              size="lg"
              data-ocid="causes.primary_button"
              className="bg-forest-600 hover:bg-forest-700 text-white shadow-green"
            >
              Support a Cause <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ─── Donate Now Section ──────────────────────────────────────────── */}
      <section id="donate" className="py-20 gradient-donate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-gold-300 text-sm font-semibold mb-3 border border-gold-400/30">
              عطیہ کریں
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">
              Donate Karein — EasyPaisa
            </h2>
            <p className="urdu text-white/80 text-lg">عطیہ کریں — ایزی پیسہ</p>
            {pledgeCount !== undefined && (
              <p className="text-gold-300 mt-3 font-medium">
                🎉 {Number(pledgeCount)} donors have already pledged!
              </p>
            )}
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* EasyPaisa Instructions */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              {/* Account Card */}
              <div className="account-card rounded-3xl p-6 mb-6 green-glow">
                <p className="text-white/70 text-sm mb-2 text-center">
                  EasyPaisa Account
                </p>
                <div className="flex items-center justify-center gap-3 mb-2">
                  <span className="font-mono text-3xl font-bold tracking-widest text-white">
                    03048100500
                  </span>
                  <button
                    type="button"
                    onClick={copyNumber}
                    data-ocid="donate.button"
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                    title="Copy number"
                  >
                    {copied ? (
                      <CheckCircle className="w-5 h-5 text-gold-300" />
                    ) : (
                      <Copy className="w-5 h-5 text-white" />
                    )}
                  </button>
                </div>
                <p className="urdu text-white/80 text-center text-sm">
                  مساوی حصہ فاؤنڈیشن
                </p>
                <p className="text-white/70 text-center text-sm">
                  Equal Share Foundation
                </p>
              </div>

              {/* Steps */}
              <div className="space-y-4">
                <h3 className="font-display text-white font-bold text-xl mb-4">
                  How to Donate / کیسے عطیہ دیں
                </h3>
                {[
                  {
                    step: 1,
                    en: "Open EasyPaisa App",
                    ur: "ایزی پیسہ ایپ کھولیں",
                  },
                  {
                    step: 2,
                    en: 'Select "Send Money"',
                    ur: '"پیسے بھیجیں" منتخب کریں',
                  },
                  {
                    step: 3,
                    en: "Enter: 03048100500",
                    ur: "نمبر لکھیں: 03048100500",
                  },
                  {
                    step: 4,
                    en: "Enter amount and confirm",
                    ur: "رقم داخل کریں اور تصدیق کریں",
                  },
                ].map(({ step, en, ur }) => (
                  <div key={step} className="flex gap-4 items-start">
                    <div className="w-9 h-9 rounded-full bg-gold-400/30 border border-gold-400/50 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-gold-300 font-bold text-sm">
                        {step}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-medium">{en}</p>
                      <p className="urdu text-white/70 text-sm">{ur}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-gold-300 font-semibold text-center text-sm mb-1">
                  جزاک اللہ خیر
                </p>
                <p className="text-white/60 text-center text-xs">
                  May Allah reward you abundantly for your generosity
                </p>
              </div>
            </motion.div>

            {/* Pledge Form */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 border border-white/20"
            >
              <h3 className="font-display text-white font-bold text-xl mb-2">
                Register Your Pledge
              </h3>
              <p className="urdu text-white/70 text-sm mb-6">
                اپنا عہد درج کریں
              </p>

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
                data-ocid="donate.modal"
              >
                <div>
                  <Label className="text-white/80 mb-1.5 block">
                    Your Name / آپ کا نام
                  </Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter your full name"
                    data-ocid="donate.input"
                    className="bg-white/10 border-white/30 text-white placeholder:text-white/40 focus:border-gold-400"
                  />
                  {formErrors.name && (
                    <p
                      className="text-red-300 text-xs mt-1"
                      data-ocid="donate.error_state"
                    >
                      {formErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="text-white/80 mb-1.5 block">
                    Pledge Amount (PKR) / رقم (روپے)
                  </Label>
                  <Input
                    type="number"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                    placeholder="e.g. 500"
                    min="1"
                    data-ocid="donate.input"
                    className="bg-white/10 border-white/30 text-white placeholder:text-white/40 focus:border-gold-400"
                  />
                  {formErrors.amount && (
                    <p
                      className="text-red-300 text-xs mt-1"
                      data-ocid="donate.error_state"
                    >
                      {formErrors.amount}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="text-white/80 mb-1.5 block">
                    Message (Optional) / پیغام
                  </Label>
                  <Textarea
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    placeholder="Leave a message of hope..."
                    rows={3}
                    data-ocid="donate.textarea"
                    className="bg-white/10 border-white/30 text-white placeholder:text-white/40 focus:border-gold-400 resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitPledge.isPending}
                  data-ocid="donate.submit_button"
                  className="w-full bg-gold-400 hover:bg-gold-500 text-forest-900 font-bold text-base py-6 shadow-gold"
                >
                  {submitPledge.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />{" "}
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Heart className="w-5 h-5 mr-2" /> عہد کریں / Pledge Now
                    </>
                  )}
                </Button>

                {submitPledge.isSuccess && (
                  <div className="text-center" data-ocid="donate.success_state">
                    <CheckCircle className="w-8 h-8 text-gold-300 mx-auto mb-2" />
                    <p className="text-gold-300 font-medium">
                      Pledge registered! Shukriya!
                    </p>
                    <p className="urdu text-white/70 text-sm">
                      عہد ثبت ہو گیا! شکریہ!
                    </p>
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── Impact Numbers ───────────────────────────────────────────────── */}
      <section id="impact" className="py-20 bg-forest-800" ref={impactRef}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-gold-300 text-sm font-semibold mb-3">
              Our Impact
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">
              Making a Difference
            </h2>
            <p className="urdu text-white/70 text-lg">ہم فرق ڈال رہے ہیں</p>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {impactStats.map((stat) => (
              <CounterCard
                key={stat.label}
                {...stat}
                started={counterStarted}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── Contact Section ──────────────────────────────────────────────── */}
      <section id="contact" className="py-20 gradient-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-forest-100 text-forest-600 text-sm font-semibold mb-3">
              Contact Us / رابطہ کریں
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-forest-800 mb-2">
              Get in Touch
            </h2>
            <p className="urdu text-forest-600 text-lg">ہم سے رابطہ کریں</p>
          </motion.div>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: Phone,
                label: "WhatsApp",
                urduLabel: "واٹس ایپ",
                value: "+92 304 8100500",
                href: "https://wa.me/923048100500",
                ocid: "contact.link",
              },
              {
                icon: Mail,
                label: "Email",
                urduLabel: "ای میل",
                value: "info@equalsharefoundation.org",
                href: "mailto:info@equalsharefoundation.org",
                ocid: "contact.link",
              },
              {
                icon: MapPin,
                label: "Location",
                urduLabel: "مقام",
                value: "Pakistan",
                href: "#",
                ocid: "contact.link",
              },
            ].map((item) => (
              <motion.a
                key={item.label}
                href={item.href}
                target={item.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                data-ocid={item.ocid}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
                className="flex flex-col items-center gap-3 p-6 bg-white rounded-2xl shadow-card border border-border hover:shadow-green transition-shadow text-center"
              >
                <div className="w-12 h-12 rounded-full bg-forest-50 flex items-center justify-center">
                  <item.icon className="w-6 h-6 text-forest-600" />
                </div>
                <div>
                  <p className="font-semibold text-forest-800">{item.label}</p>
                  <p className="urdu text-forest-600 text-sm">
                    {item.urduLabel}
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">
                    {item.value}
                  </p>
                </div>
              </motion.a>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 text-center"
          >
            <a
              href="https://wa.me/923048100500?text=Assalam%20o%20Alaikum%2C%20I%20want%20to%20donate%20to%20Equal%20Share%20Foundation"
              target="_blank"
              rel="noopener noreferrer"
              data-ocid="contact.primary_button"
            >
              <Button
                size="lg"
                className="bg-green-500 hover:bg-green-600 text-white shadow-green"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                WhatsApp Karein / واٹس ایپ کریں
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      {/* ─── Footer ───────────────────────────────────────────────────────── */}
      <footer className="bg-forest-900 text-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <img
                src="/assets/generated/logo-transparent.dim_300x300.png"
                alt="Equal Share Foundation"
                className="w-12 h-12 object-contain"
              />
              <div>
                <p className="font-display font-bold text-lg">
                  Equal Share Foundation
                </p>
                <p className="urdu text-white/70 text-sm">مساوی حصہ فاؤنڈیشن</p>
              </div>
            </div>

            <div className="text-center">
              <p className="urdu text-gold-300 text-sm mb-1">
                ہر انسان کی مدد کرنا ہمارا فرض ہے
              </p>
              <p className="text-white/60 text-xs">
                It is our duty to help every human being
              </p>
            </div>

            <div className="text-center md:text-right">
              <p className="text-white/40 text-xs">
                © {new Date().getFullYear()} Equal Share Foundation. All rights
                reserved.
              </p>
              <p className="text-white/30 text-xs mt-1">
                Built with <Heart className="w-3 h-3 inline text-red-400" />{" "}
                using{" "}
                <a
                  href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-white/50"
                >
                  caffeine.ai
                </a>
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap justify-center gap-4">
            {navLinks.map((link) => (
              <button
                type="button"
                key={link.id}
                onClick={() => scrollTo(link.id)}
                data-ocid="nav.link"
                className="text-white/50 hover:text-white text-sm transition-colors"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
