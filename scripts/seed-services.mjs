/**
 * Seed the site_content table with the restructured 6-service content.
 * Run with: node --env-file=.env.local scripts/seed-services.mjs
 */
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

async function upsert(key, value) {
  await sql`
    insert into site_content (key, value)
    values (${key}, ${JSON.stringify(value)}::jsonb)
    on conflict (key) do update set value = excluded.value
  `;
  console.log(`✓ ${key}`);
}

const settings = {
  name: "Siang Origin Technologies",
  shortName: "Siang Origin",
  tagline: "Mobile apps, websites, AI and digital marketing — built for growth.",
  location: "Itanagar, Arunachal Pradesh",
  contactEmail: "hello@siangorigin.com",
  careersEmail: "careers@siangorigin.com",
  nav: [
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "Studio", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Contact", href: "/contact" },
  ],
  navCta: "Start a project",
  navCtaHref: "/contact",
  metaDescription:
    "Siang Origin builds mobile apps, custom websites, AI agents, workflow automations and digital marketing campaigns for businesses in Itanagar, Arunachal Pradesh and worldwide.",
  keywords: [
    "Siang Origin Technologies",
    "mobile app development",
    "iOS app development",
    "Android app development",
    "custom website development",
    "web application development",
    "CRM development",
    "ERP development",
    "3D website",
    "dashboard development",
    "digital marketing",
    "SEO",
    "local SEO",
    "Google Ads",
    "Meta Ads",
    "motion graphics",
    "video production Itanagar",
    "Reels",
    "graphic design",
    "AI agent",
    "agentic AI",
    "workflow automation",
    "WhatsApp automation",
    "Telegram automation",
    "bulk email",
    "bulk WhatsApp",
    "n8n automation",
    "app development in Arunachal Pradesh",
    "website development in Itanagar",
    "digital marketing Itanagar",
    "Itanagar",
    "Arunachal Pradesh",
    "Northeast India",
  ],
  socialProfiles: [],
  googleVerification: "",
  bingVerification: "",
  ctaTitle: "Let's build what's next for your business.",
  ctaText:
    "Tell us what you need — an app, a website, more customers or a smarter way to work. You'll get honest advice, a clear plan and a reply from a real person.",
  ctaButton: "Start a conversation",
};

const home = {
  heroBadge: "Apps · Websites · AI · Digital Marketing",
  heroTitle: "Technology and marketing —",
  heroHighlight: "built to grow your business.",
  heroText:
    "Siang Origin builds mobile apps, custom websites, AI agents, workflow automations and digital marketing campaigns. One team. Clear results. From Itanagar, for businesses everywhere.",
  heroPrimaryCta: "Start a project",
  heroSecondaryCta: "Explore services",
  heroPanelTitle: "What we do",
  marquee: [
    "Mobile apps",
    "iOS & Android",
    "Custom websites",
    "CRM & ERP systems",
    "3D websites",
    "Dashboards",
    "Digital marketing",
    "Google & Meta Ads",
    "Motion graphics",
    "Videography",
    "Reels & social",
    "AI agents",
    "WhatsApp AI",
    "Workflow automation",
    "Bulk email",
    "Bulk WhatsApp",
  ],
  audienceEyebrow: "Who we work with",
  audienceTitle: "Rooted in Arunachal. Working with the world.",
  audiences: [
    {
      title: "Local businesses",
      description:
        "Shops, restaurants, hotels, clinics, schools and startups across Itanagar and Northeast India. We build your app or website, run your digital marketing and set up automations so you spend less time on repetitive tasks.",
      items:
        "Custom websites & apps, Digital marketing & ads, WhatsApp automation, Bulk messaging campaigns",
    },
    {
      title: "Growing companies",
      description:
        "Founders and growing brands across India and internationally. Senior-quality mobile apps, AI agents, workflow automations and marketing delivered remotely, documented properly and priced competitively.",
      items:
        "Mobile app development, Custom software & dashboards, AI agents & automation, Digital marketing at scale",
    },
  ],
  servicesEyebrow: "Services",
  servicesTitle: "Six services that move the needle.",
  servicesText:
    "Build products customers use, bring them in with great marketing, and run your business smarter with AI. Six focused services — use one, or let one team handle everything.",
  servicesLink: "View all services",
  goalsEyebrow: "Where to start",
  goalsTitle: "Tell us the goal. We'll build the solution.",
  goals: [
    {
      title: "Launch an app or website",
      description:
        "Mobile apps for iOS and Android, custom websites, CRMs, ERPs, 3D sites and dashboards — built properly from the start.",
      items: "Mobile Applications, Custom Website Development",
    },
    {
      title: "Get more customers",
      description:
        "SEO, Google Ads, Meta Ads, social media, Reels, motion graphics, videography and graphic design — campaigns that bring real results.",
      items: "Digital Marketing, Bulk Email & WhatsApp",
    },
    {
      title: "Work smarter with AI",
      description:
        "AI agents that answer customers around the clock, automate lead qualification, and connect your tools so your team focuses on what matters.",
      items: "Custom Agentic AI, Workflow Automation",
    },
    {
      title: "Reach customers at scale",
      description:
        "Managed bulk email and WhatsApp campaigns with segmentation, templates and reporting — turn your contact list into a growth channel.",
      items: "Bulk Email & WhatsApp, Digital Marketing",
    },
  ],
  workEyebrow: "Selected work",
  workTitle: "Recent projects",
  workLink: "All projects",
  processEyebrow: "How we work",
  processTitle: "A clear process, from first call to measurable results.",
  steps: [
    {
      title: "Discover",
      description:
        "We learn your business, customers and numbers, and audit what you already have. No templates, no guesswork.",
    },
    {
      title: "Plan",
      description:
        "You get a written plan with scope, timeline, budget and the metrics we'll be measured against.",
    },
    {
      title: "Build & launch",
      description:
        "Design, development and content in short cycles, with regular check-ins so there are no surprises.",
    },
    {
      title: "Measure & grow",
      description:
        "We track what matters, report in plain language and keep improving what's working.",
    },
  ],
  whyEyebrow: "Why Siang Origin",
  whyTitle: "A partner, not a vendor.",
  reasons: [
    {
      title: "One team, every discipline",
      description:
        "Developers, marketers, designers and AI engineers under one roof. No juggling agencies, no lost hand-offs.",
    },
    {
      title: "Outcome-first, always",
      description:
        "We start with your goals and numbers, so every hour and every rupee has a job to do.",
    },
    {
      title: "You own everything",
      description:
        "Domains, ad accounts, code, designs and data stay in your name — always.",
    },
    {
      title: "Local roots, global standards",
      description:
        "Based in Itanagar, held to the quality bar of the best studios anywhere — with the communication to match.",
    },
  ],
  aboutEyebrow: "The studio",
  aboutText:
    "We're a growing team from Arunachal Pradesh working where technology and marketing meet — for businesses next door and across the world.",
  aboutLink: "About the studio",
  faqEyebrow: "FAQ",
  faqTitle: "Questions, answered.",
  faqs: [
    {
      question: "Do you work with businesses outside Arunachal Pradesh?",
      answer:
        "Yes. We work with local businesses across Northeast India and with clients across India and internationally. Projects run remotely through video calls, shared workspaces and regular written updates.",
    },
    {
      question: "Can I hire you for just one service?",
      answer:
        "Absolutely. Many clients start with one thing — an app, a website, an ad campaign or a WhatsApp bot — and add more as they see results. You only pay for what you need.",
    },
    {
      question: "How much does a project cost?",
      answer:
        "It depends on the scope. After a short discovery call we send a written proposal with either a fixed price or a monthly retainer, so you know exactly what you're paying for before anything starts.",
    },
    {
      question: "How long does it take?",
      answer:
        "A landing page can go live within days. A mobile app or custom web system usually takes a few weeks to a few months, planned in clear phases with milestones.",
    },
    {
      question: "Do you provide support after launch?",
      answer:
        "Yes. We offer maintenance, hosting, marketing retainers and support plans so your app, site, campaigns and automations keep performing long after launch.",
    },
    {
      question: "Which industries do you work with?",
      answer:
        "Retail, hospitality, tourism, education, healthcare, real estate, startups and more. The fundamentals of building and growing a business are the same — we adapt the approach to your market.",
    },
  ],
};

const services = {
  metaDescription:
    "Mobile apps, custom websites, digital marketing, AI agents, workflow automation and bulk messaging from Siang Origin Technologies — Itanagar, Arunachal Pradesh.",
  eyebrow: "Services",
  title: "Six services. Built to grow your business.",
  intro:
    "Build products your customers use, bring them in with great marketing, and run your business smarter with AI. Six focused services — use one or let one team handle everything.",
  pillars: [
    {
      key: "brand",
      title: "Build",
      question: "What are you building?",
      description:
        "Mobile apps and custom websites engineered for real users and built to last — no templates, no shortcuts.",
    },
    {
      key: "growth",
      title: "Grow",
      question: "How do customers find you?",
      description:
        "Digital marketing, content and outreach that bring in qualified customers — not just clicks.",
    },
    {
      key: "technology",
      title: "",
      question: "",
      description: "",
    },
    {
      key: "intelligence",
      title: "Automate",
      question: "How do you work smarter?",
      description:
        "AI agents and automated workflows that remove repetitive work and let your team focus on what matters.",
    },
  ],
  categories: [
    {
      pillar: "brand",
      icon: "code",
      title: "Mobile Applications",
      summary: "Apps your customers actually use.",
      description:
        "iOS and Android apps built with React Native or Flutter — from a first MVP to a full product. We handle design, development, testing and App Store submission.",
      items:
        "iOS app development, Android app development, React Native, Flutter, UI/UX design, MVP build, App Store submission, Post-launch support",
      outcomes:
        "A polished app on both platforms, Fast performance on any device, Clean code you own outright, A clear roadmap from MVP to full product",
      idealFor:
        "Founders launching a mobile product, and businesses that need an app for their customers or team.",
    },
    {
      pillar: "brand",
      icon: "monitor",
      title: "Custom Website Development",
      summary: "Websites and web apps built right.",
      description:
        "Business websites, 3D websites, CRMs, ERPs, dashboards, portals and web applications — custom-built for your workflow, not bent from a template.",
      items:
        "Business websites, 3D websites, CRM development, ERP development, Dashboards, Customer portals, Web applications, E-commerce, UI/UX design",
      outcomes:
        "A fast, secure website or system, Built exactly to your specification, Easy for your team to use, Architecture that scales as you grow",
      idealFor:
        "Businesses that need more than a template — custom tools, complex workflows or a site that stands out.",
    },
    {
      pillar: "growth",
      icon: "megaphone",
      title: "Digital Marketing",
      summary: "More customers. Better results.",
      description:
        "SEO, Google Ads, Meta Ads, social media management, Reels, motion graphics, video production and graphic design — everything you need to get found and chosen.",
      items:
        "SEO & local SEO, Google Ads, Meta Ads, Social media management, Reels & short-form video, Motion graphics, Videography, Video editing, Graphic design, Content creation",
      outcomes:
        "More qualified leads and enquiries, Higher Google and Maps visibility, On-brand content for every platform, Clear monthly reporting",
      idealFor:
        "Local businesses that want more calls and walk-ins, and growing brands that need consistent content and paid traffic.",
    },
    {
      pillar: "growth",
      icon: "cart",
      title: "Bulk Email & WhatsApp",
      summary: "Reach thousands. Spend less.",
      description:
        "Managed bulk email and bulk WhatsApp campaigns with audience segmentation, branded templates, scheduling and reporting — turn your contact list into a revenue channel.",
      items:
        "Bulk email campaigns, Bulk WhatsApp campaigns, Audience segmentation, Template design, Campaign scheduling, Delivery reporting, List management",
      outcomes:
        "Campaigns sent to thousands in minutes, Higher open and response rates, Segmented audiences for relevant messages, Clear reporting on every send",
      idealFor:
        "Businesses with a customer list ready to be used — product launches, promotions, announcements and re-engagement.",
    },
    {
      pillar: "intelligence",
      icon: "bot",
      title: "Custom Agentic AI",
      summary: "AI that works while you sleep.",
      description:
        "Custom AI agents, chatbots and voice agents for WhatsApp, Telegram, your website or your internal tools — built for your exact use case, not a generic template.",
      items:
        "AI agents, WhatsApp AI chatbots, Telegram bots, Voice agents, Lead qualification bots, Customer support AI, Internal AI tools, LLM integrations",
      outcomes:
        "Instant replies to customers at any hour, Leads qualified and routed automatically, Repetitive questions handled without staff, Custom AI shaped around your workflow",
      idealFor:
        "Businesses drowning in repetitive customer messages, and teams that want to put AI to practical, measurable use.",
    },
    {
      pillar: "intelligence",
      icon: "trending",
      title: "Workflow Automation",
      summary: "Connect your tools. Remove the manual work.",
      description:
        "n8n-powered automations that connect your website, WhatsApp, Telegram, CRM and other tools — so data flows and tasks happen without anyone touching a keyboard.",
      items:
        "n8n automation, WhatsApp automation, Telegram automation, Website automations, CRM integrations, API integrations, Notification workflows, Data pipeline automation",
      outcomes:
        "Hours of manual work removed every week, Tools that talk to each other seamlessly, Fewer errors from copy-paste and hand-offs, Automations you own and can modify",
      idealFor:
        "Teams wasting time on repetitive tasks between systems — and businesses ready to run leaner without hiring more people.",
    },
  ],
  ctaTitle: "Not sure where to start?",
  ctaText:
    "Tell us what you're trying to achieve. We'll recommend the right service — and tell you honestly if something else would serve you better.",
};

const about = {
  metaDescription:
    "Siang Origin Technologies builds mobile apps, websites, AI agents, workflow automations and digital marketing campaigns from Itanagar, Arunachal Pradesh.",
  eyebrow: "Studio",
  title: "Local roots. Global ambition.",
  intro:
    "Siang Origin Technologies is a technology and marketing company based in Itanagar, Arunachal Pradesh. We build apps, websites and AI systems — and run the marketing that fills them with customers.",
  whoLabel: "Who we are",
  whoParagraphs: [
    "We started Siang Origin to give businesses one reliable partner for building and growing — instead of a different vendor for every problem.",
    "Our team builds mobile apps, custom websites, AI agents and workflow automations, and runs digital marketing campaigns that bring in real customers. Because it's one team, nothing gets lost between hand-offs.",
    "We work with businesses across Northeast India and with founders and brands internationally. The standard is the same for both: clear communication, honest advice and work we're proud to put our name on.",
  ],
  whatLabel: "What we do",
  thinkLabel: "Principles",
  thinkTitle: "Start with the goal. Build only what moves it.",
  thinkText:
    "Every engagement begins with your numbers — leads, sales, hours saved — not a list of deliverables. Then we build the simplest combination of technology and marketing that gets you there, and measure it honestly.",
  journeyLabel: "Where we're headed",
  journeyTitle: "From Arunachal, for the world.",
  journeyText:
    "We're building a company that proves world-class technology and marketing work can come from anywhere — creating opportunities for local talent while helping businesses everywhere grow.",
};

const work = {
  metaDescription:
    "Selected apps, websites, automations and marketing campaigns by Siang Origin Technologies for local and international clients.",
  eyebrow: "Work",
  title: "Selected projects.",
  intro:
    "Apps, websites, AI systems and marketing campaigns we have built with our clients — and a few ventures of our own.",
};

const careers = {
  metaDescription:
    "Open roles at Siang Origin Technologies — mobile development, web development, digital marketing, AI and automation careers in Itanagar, Arunachal Pradesh.",
  eyebrow: "Careers",
  title: "Build with us.",
  intro:
    "We're a growing team of developers, marketers, AI engineers and automation specialists. If you care about craft and want real ownership over meaningful work, we'd like to hear from you.",
  listTitle: "Open roles",
  emptyText:
    "There are no open roles right now — but we are always glad to hear from exceptional people.",
  openEyebrow: "Open application",
  openTitle: "Don't see the right role?",
  openText:
    "Send a short note about yourself and the work you would like to do, with your CV attached.",
};

const contact = {
  metaDescription:
    "Contact Siang Origin Technologies about mobile apps, website development, digital marketing, AI agents or workflow automation for your business.",
  eyebrow: "Contact",
  title: "Let's build something together.",
  intro:
    "Tell us what you need — an app, a website, more customers, an AI agent or a smarter way to work. We'll reply with honest advice and clear next steps.",
  messageLabel: "How can we help?",
  messagePlaceholder:
    "What do you need help with? Share your goals, timeline and budget if you have one.",
  successTitle: "Thank you — message received.",
  successText: "We read every message personally and will be in touch shortly.",
};

console.log("Seeding site_content...\n");
await upsert("settings", settings);
await upsert("home", home);
await upsert("services", services);
await upsert("about", about);
await upsert("work", work);
await upsert("careers", careers);
await upsert("contact", contact);
console.log("\nDone.");
