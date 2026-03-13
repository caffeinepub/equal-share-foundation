import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  ChevronDown,
  Copy,
  DollarSign,
  ExternalLink,
  Globe,
  Heart,
  Loader2,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Shield,
  Smartphone,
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

// ─── Quick Donate Component ───────────────────────────────────────────────────
const PRESET_AMOUNTS = [100, 500, 1000, 2000, 5000, 10000];

function QuickDonate() {
  const [selectedAmount, setSelectedAmount] = useState<number>(500);
  const [customAmount, setCustomAmount] = useState("");

  const finalAmount = customAmount
    ? Math.max(1, Number(customAmount) || 0)
    : selectedAmount;

  const handleEasyPaisa = () => {
    const amount = finalAmount || 500;
    // Try deep link first
    const deepLink = `easypaisa://send?mobile=03048100500&amount=${amount}`;
    window.location.href = deepLink;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 border border-gold-400/30 mb-8"
    >
      {/* Heading */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-400/20 border border-gold-400/40 mb-3">
          <Smartphone className="w-4 h-4 text-gold-300" />
          <span className="text-gold-300 text-sm font-semibold">
            Quick Donate
          </span>
        </div>
        <h3 className="font-display text-white font-bold text-2xl mb-1">
          Jaldi Donate Karein
        </h3>
        <p className="urdu text-white/80 text-base">جلدی عطیہ دیں</p>
      </div>

      {/* Preset Amount Grid */}
      <div className="grid grid-cols-3 gap-3 mb-5" data-ocid="donate.panel">
        {PRESET_AMOUNTS.map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => {
              setSelectedAmount(amount);
              setCustomAmount("");
            }}
            data-ocid="donate.toggle"
            className={`py-3 px-2 rounded-xl font-bold text-sm transition-all duration-200 border-2 ${
              selectedAmount === amount && !customAmount
                ? "border-gold-400 bg-gold-400/25 text-gold-300 scale-105 shadow-lg shadow-gold-400/20"
                : "border-white/20 bg-white/5 text-white/80 hover:border-gold-400/50 hover:bg-white/10"
            }`}
          >
            <span className="block text-xs text-white/50 mb-0.5">PKR</span>
            {amount.toLocaleString()}
          </button>
        ))}
      </div>

      {/* Custom Amount */}
      <div className="mb-5">
        <Label className="text-white/70 text-xs mb-2 block">
          Ya apni marzi ki raqam likhein / یا اپنی مرضی کی رقم لکھیں
        </Label>
        <Input
          type="number"
          value={customAmount}
          onChange={(e) => {
            setCustomAmount(e.target.value);
            setSelectedAmount(0);
          }}
          placeholder="Custom amount (PKR)"
          min="1"
          data-ocid="donate.input"
          className="bg-white/10 border-white/30 text-white placeholder:text-white/40 focus:border-gold-400"
        />
      </div>

      {/* Selected Amount Display */}
      <div className="text-center mb-5 py-3 rounded-2xl bg-white/5 border border-white/10">
        <p className="text-white/60 text-xs mb-1">
          Aap donate karenge / آپ عطیہ کریں گے
        </p>
        <p className="font-display text-3xl font-bold text-gold-300">
          PKR {(finalAmount || 500).toLocaleString()}
        </p>
      </div>

      {/* EasyPaisa Button */}
      <button
        type="button"
        onClick={handleEasyPaisa}
        data-ocid="donate.primary_button"
        className="w-full py-4 rounded-2xl font-bold text-lg text-forest-900 shadow-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.75 0.14 80), oklch(0.82 0.18 75), oklch(0.75 0.14 80))",
          boxShadow: "0 8px 30px oklch(0.75 0.14 80 / 0.4)",
        }}
      >
        <span className="flex items-center justify-center gap-2">
          <Smartphone className="w-5 h-5" />
          EasyPaisa Se Donate Karein
        </span>
        <span
          className="block text-sm font-medium mt-0.5 urdu"
          style={{ color: "oklch(0.2 0.08 155)" }}
        >
          ایزی پیسہ سے عطیہ دیں
        </span>
      </button>

      {/* Fallback link */}
      <p className="text-center mt-3 text-white/40 text-xs">
        App nahi hai?{" "}
        <a
          href="https://easypaisa.com.pk/send-money?mobile=03048100500"
          target="_blank"
          rel="noopener noreferrer"
          data-ocid="donate.link"
          className="text-gold-300/70 underline hover:text-gold-300 transition-colors"
        >
          Website se donate karein
        </a>
      </p>
    </motion.div>
  );
}

// ─── Photo Gallery Section ────────────────────────────────────────────────────
const galleryImages = [
  {
    src: "/assets/uploads/images-4--1.jpeg",
    alt: "Foundation work - community support",
    span: "col-span-1 row-span-2",
  },
  {
    src: "/assets/uploads/images-5--2.jpeg",
    alt: "Food distribution for families",
    span: "col-span-1 row-span-1",
  },
  {
    src: "/assets/uploads/images-3.jpeg",
    alt: "Children receiving clean water",
    span: "col-span-1 row-span-1",
  },
  {
    src: "/assets/uploads/images-6--4.jpeg",
    alt: "Foundation outreach program",
    span: "col-span-1 row-span-1",
  },
  {
    src: "/assets/uploads/D6L0kz1V4AAziFY-5.jpg",
    alt: "Mother with child receiving food aid",
    span: "col-span-1 row-span-1",
  },
  {
    src: "/assets/uploads/106856441-1616133451584-gettyimages-1220094157-AFP_1TH2N0-6.jpeg",
    alt: "Children waiting in line for aid",
    span: "col-span-1 row-span-1",
  },
];

function PhotoGallery() {
  return (
    <section className="py-20 bg-forest-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-gold-300 text-sm font-semibold mb-3 border border-gold-400/30">
            Gallery / گیلری
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">
            Our Work in Action
          </h2>
          <p className="urdu text-white/70 text-lg">ہمارا کام</p>
          <div className="w-16 h-1 bg-gold-400 mx-auto rounded-full mt-4" />
        </motion.div>

        {/* Masonry-style grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {galleryImages.map((img, i) => (
            <motion.div
              key={img.src}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ scale: 1.02, zIndex: 10 }}
              className={`relative overflow-hidden rounded-2xl ${
                i === 0 ? "row-span-2" : ""
              }`}
              style={{ aspectRatio: i === 0 ? "3/4" : "4/3" }}
            >
              <img
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <p className="urdu text-white/60 text-sm">
            آپ کے عطیہ سے ہم یہ کام جاری رکھ سکتے ہیں
          </p>
          <p className="text-white/50 text-sm mt-1">
            Your donations make this work possible
          </p>
        </motion.div>
      </div>
    </section>
  );
}

// ─── International Donate Component ──────────────────────────────────────────
const intlServices = [
  {
    name: "Remitly",
    tagline: "Send to EasyPaisa wallet directly",
    urduTagline: "براہ راست EasyPaisa والٹ میں",
    url: "https://remitly.com/us/send-money/pakistan",
    emoji: "💙",
    colorClass: "border-blue-400/40 bg-blue-500/10",
    badgeClass: "bg-blue-500/20 text-blue-300 border-blue-400/30",
    btnClass:
      "bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border-blue-400/30",
  },
  {
    name: "WorldRemit",
    tagline: "Direct to EasyPaisa mobile wallet",
    urduTagline: "موبائل والٹ میں براہ راست",
    url: "https://www.worldremit.com/en/pakistan",
    emoji: "💜",
    colorClass: "border-purple-400/40 bg-purple-500/10",
    badgeClass: "bg-purple-500/20 text-purple-300 border-purple-400/30",
    btnClass:
      "bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border-purple-400/30",
  },
  {
    name: "Wise",
    tagline: "Low fee international transfer",
    urduTagline: "کم فیس میں بین الاقوامی ترسیل",
    url: "https://wise.com/send#payOut=MOBILE_WALLET",
    emoji: "💚",
    colorClass: "border-emerald-400/40 bg-emerald-500/10",
    badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30",
    btnClass:
      "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border-emerald-400/30",
  },
  {
    name: "Western Union",
    tagline: "Send cash or bank transfer",
    urduTagline: "نقد یا بینک ٹرانسفر",
    url: "https://www.westernunion.com/us/en/send-money/app/start",
    emoji: "💛",
    colorClass: "border-yellow-400/40 bg-yellow-500/10",
    badgeClass: "bg-yellow-500/20 text-yellow-300 border-yellow-400/30",
    btnClass:
      "bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-200 border-yellow-400/30",
  },
];

function InternationalDonate() {
  const [copiedIntl, setCopiedIntl] = useState(false);

  const copyIntlNumber = async () => {
    await navigator.clipboard.writeText("03048100500");
    setCopiedIntl(true);
    toast.success("Number copied!");
    setTimeout(() => setCopiedIntl(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 border border-white/20 mb-8"
    >
      {/* Heading */}
      <div className="text-center mb-7">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 mb-3">
          <DollarSign className="w-4 h-4 text-gold-300" />
          <span className="text-gold-300 text-sm font-semibold">
            International
          </span>
        </div>
        <h3 className="font-display text-white font-bold text-2xl mb-1">
          Send from Abroad
        </h3>
        <p className="urdu text-white/80 text-base leading-loose">
          بیرون ملک سے بھیجیں
        </p>
        <p className="urdu text-white/60 text-sm mt-2 leading-loose">
          ڈالر یا کسی بھی کرنسی میں عطیہ بھیجیں — براہ راست ہمارے EasyPaisa
          اکاؤنٹ میں
        </p>
      </div>

      {/* Service Cards 2×2 */}
      <div className="grid grid-cols-2 gap-3 mb-6" data-ocid="intl.panel">
        {intlServices.map((svc) => (
          <motion.div
            key={svc.name}
            whileHover={{ y: -3, scale: 1.02 }}
            transition={{ duration: 0.2 }}
            className={`rounded-2xl p-4 border flex flex-col gap-3 ${svc.colorClass}`}
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl">{svc.emoji}</span>
              <div>
                <p className="font-bold text-white text-sm leading-tight">
                  {svc.name}
                </p>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full border font-medium ${svc.badgeClass}`}
                >
                  Pakistan ✓
                </span>
              </div>
            </div>
            <div>
              <p className="text-white/70 text-xs leading-snug">
                {svc.tagline}
              </p>
              <p className="urdu text-white/50 text-xs mt-0.5">
                {svc.urduTagline}
              </p>
            </div>
            <a
              href={svc.url}
              target="_blank"
              rel="noopener noreferrer"
              data-ocid="intl.link"
              className={`flex items-center justify-center gap-1.5 w-full py-2 rounded-xl text-xs font-semibold border transition-colors ${svc.btnClass}`}
            >
              Send Now <ExternalLink className="w-3 h-3" />
            </a>
          </motion.div>
        ))}
      </div>

      {/* Info Box */}
      <div className="rounded-2xl p-5 bg-white/5 border border-gold-400/25">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-full bg-gold-400/20 flex items-center justify-center shrink-0">
            <span className="text-sm">📋</span>
          </div>
          <p className="text-gold-300 font-semibold text-sm">
            Account Details / اکاؤنٹ تفصیلات
          </p>
        </div>

        <div className="space-y-2.5 mb-4">
          {[
            { label: "Account Number", value: "03048100500", mono: true },
            { label: "Account Name", value: "Equal Share Foundation" },
            { label: "Country", value: "Pakistan 🇵🇰" },
            { label: "Service", value: "EasyPaisa Mobile Wallet" },
          ].map(({ label, value, mono }) => (
            <div
              key={label}
              className="flex justify-between items-center gap-4"
            >
              <span className="text-white/50 text-xs">{label}</span>
              <span
                className={`text-white text-xs font-semibold ${mono ? "font-mono tracking-wider" : ""}`}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* Copy number */}
        <div className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 border border-white/10 mb-4">
          <span className="font-mono text-white font-bold tracking-widest text-lg">
            03048100500
          </span>
          <button
            type="button"
            onClick={copyIntlNumber}
            data-ocid="intl.button"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
            title="Copy number"
          >
            {copiedIntl ? (
              <CheckCircle className="w-4 h-4 text-gold-300" />
            ) : (
              <Copy className="w-4 h-4 text-white" />
            )}
          </button>
        </div>

        <div className="space-y-1">
          <p className="urdu text-white/60 text-xs leading-loose text-right">
            جب آپ ان سروسز پر جائیں تو &apos;Mobile Wallet&apos; یا
            &apos;EasyPaisa&apos; سلیکٹ کریں اور یہ نمبر درج کریں
          </p>
          <p className="text-white/50 text-xs leading-relaxed">
            On these services, select &quot;Mobile Wallet&quot; or
            &quot;EasyPaisa&quot; and enter this number.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Donate Tab Switcher ──────────────────────────────────────────────────────
function DonateTabSwitcher() {
  return (
    <Tabs defaultValue="pakistan" className="w-full mb-2">
      <TabsList
        className="w-full h-14 mb-6 p-1 rounded-2xl bg-white/10 border border-white/20"
        data-ocid="donate.tab"
      >
        <TabsTrigger
          value="pakistan"
          data-ocid="donate.tab"
          className="flex-1 h-full rounded-xl text-sm font-semibold text-white/70 data-[state=active]:bg-gold-400 data-[state=active]:text-forest-900 data-[state=active]:shadow-md transition-all"
        >
          🇵🇰 Pakistan / پاکستان
        </TabsTrigger>
        <TabsTrigger
          value="international"
          data-ocid="donate.tab"
          className="flex-1 h-full rounded-xl text-sm font-semibold text-white/70 data-[state=active]:bg-white/20 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
        >
          🌍 International / بیرون ملک
        </TabsTrigger>
      </TabsList>

      <TabsContent value="pakistan" className="mt-0">
        <QuickDonate />
      </TabsContent>

      <TabsContent value="international" className="mt-0">
        <InternationalDonate />
      </TabsContent>
    </Tabs>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
function CopyLinkButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        "https://app.caffeine.ai/equal-share-foundation",
      );
      setCopied(true);
      toast.success("Link copy ho gaya! 🔗");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Copy nahi hua, manually copy karein.");
    }
  };

  return (
    <motion.button
      onClick={handleCopy}
      data-ocid="share.copy_link_button"
      className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
      style={{ backgroundColor: copied ? "#059669" : "#6B7280" }}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.97 }}
    >
      <Copy className="h-5 w-5" />
      {copied ? "Copied! ✓" : "Link Copy Karein"}
    </motion.button>
  );
}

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
      image: "/assets/uploads/images-3.jpeg",
      urduTitle: "بچوں کی مدد",
      englishTitle: "Children Support",
      description:
        "Providing education, nutrition, and care for underprivileged children across Pakistan.",
      urduDesc: "پاکستان میں محروم بچوں کو تعلیم، غذا اور دیکھ بھال فراہم کرنا",
      icon: BookOpen,
    },
    {
      image: "/assets/uploads/D6L0kz1V4AAziFY-5.jpg",
      urduTitle: "بزرگوں کی دیکھ بھال",
      englishTitle: "Elderly Care",
      description:
        "Supporting elderly individuals with healthcare, meals, and companionship.",
      urduDesc: "بزرگ افراد کو صحت، کھانا اور ساتھ فراہم کرنا",
      icon: Heart,
    },
    {
      image: "/assets/uploads/images-5--2.jpeg",
      urduTitle: "غریب خاندان",
      englishTitle: "Poor Families",
      description:
        "Distributing food rations, clothing, and essential supplies to families in need.",
      urduDesc: "ضرورت مند خاندانوں کو راشن، کپڑے اور ضروری سامان فراہم کرنا",
      icon: Users,
    },
    {
      image:
        "/assets/uploads/106856441-1616133451584-gettyimages-1220094157-AFP_1TH2N0-6.jpeg",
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

      {/* ─── Photo Gallery Section ────────────────────────────────────────── */}
      <PhotoGallery />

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

          {/* Donate Tab Switcher — Pakistan (EasyPaisa) or International */}
          <DonateTabSwitcher />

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

      {/* ─── Social Share Section ─────────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-br from-emerald-50 to-teal-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-emerald-800 mb-2"
              style={{ fontFamily: "inherit", direction: "rtl" }}
            >
              ہماری ویب سائٹ شیئر کریں
            </h2>
            <p className="text-emerald-700 mb-2 text-lg font-medium">
              Share Our Website
            </p>
            <p className="text-gray-600 mb-10 max-w-xl mx-auto">
              اس ویب سائٹ کو اپنے دوستوں اور خاندان کے ساتھ شیئر کریں — ہر شیئر
              ایک زندگی بدل سکتا ہے۔
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {/* WhatsApp */}
              <motion.a
                href="https://wa.me/?text=Equal%20Share%20Foundation%20-%20Donate%20karo%20aur%20zarooratmand%20logon%20ki%20madad%20karo!%20https%3A%2F%2Fapp.caffeine.ai%2Fequal-share-foundation"
                target="_blank"
                rel="noopener noreferrer"
                data-ocid="share.whatsapp_button"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
                style={{ backgroundColor: "#25D366" }}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.97 }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <title>WhatsApp</title>
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                WhatsApp
              </motion.a>

              {/* Facebook */}
              <motion.a
                href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fapp.caffeine.ai%2Fequal-share-foundation"
                target="_blank"
                rel="noopener noreferrer"
                data-ocid="share.facebook_button"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
                style={{ backgroundColor: "#1877F2" }}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.97 }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <title>Facebook</title>
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                Facebook
              </motion.a>

              {/* Twitter / X */}
              <motion.a
                href="https://twitter.com/intent/tweet?text=Equal%20Share%20Foundation%20-%20Zarooratmand%20logon%20ki%20madad%20karo!&url=https%3A%2F%2Fapp.caffeine.ai%2Fequal-share-foundation"
                target="_blank"
                rel="noopener noreferrer"
                data-ocid="share.twitter_button"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
                style={{ backgroundColor: "#000000" }}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.97 }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <title>Twitter X</title>
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                Twitter / X
              </motion.a>

              {/* Copy Link */}
              <CopyLinkButton />
            </div>
          </motion.div>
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
