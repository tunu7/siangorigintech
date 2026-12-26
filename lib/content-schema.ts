// Editable site content. Each section is one row in `site_content`;
// the schema drives both the admin editor and server-side validation,
// and `defaults` is what the site shows until a section is edited.

import { isLogoPath } from "@/lib/media";

type TextField = {
  type: "text" | "textarea" | "email" | "link";
  key: string;
  label: string;
  hint?: string;
  required?: boolean;
  max?: number;
};

type SelectField = {
  type: "select";
  key: string;
  label: string;
  options: readonly string[];
};

export type SimpleField = TextField | SelectField;

export type FieldDef =
  | SimpleField
  | { type: "lines"; key: string; label: string; hint?: string }
  | { type: "logo"; key: string; label: string; hint?: string }
  | {
      type: "group";
      key: string;
      label: string;
      itemLabel: string;
      fields: SimpleField[];
      max?: number;
    }
  | { type: "heading"; label: string };

export type ContentValue = string | string[] | Record<string, string>[];

// Icons a service can show; mapped to components in app/components/ServiceIcon.
export const SERVICE_ICONS = [
  "megaphone",
  "clapperboard",
  "monitor",
  "code",
  "bot",
  "pen",
  "trending",
  "chart",
  "cart",
  "glasses",
  "cloud",
  "graduation",
] as const;

// The four jobs every business has to get right; services belong to one.
export const SERVICE_PILLARS = [
  "brand",
  "growth",
  "technology",
  "intelligence",
] as const;

const defaults = {
  settings: {
    name: "Siang Origin Technologies",
    shortName: "Siang Origin",
    // Pathname of an uploaded logo; empty shows the built-in mark.
    logo: "",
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
    socialProfiles: [] as string[],
    googleVerification: "",
    bingVerification: "",
    ctaTitle: "Let's build what's next for your business.",
    ctaText:
      "Tell us what you need — an app, a website, more customers or a smarter way to work. You'll get honest advice, a clear plan and a reply from a real person.",
    ctaButton: "Start a conversation",
  },
  home: {
    heroBadge: "Agentic AI · AI Agents · Automation",
    heroTitle: "AI agents and automation",
    heroHighlight: "that do the busywork for you.",
    heroText:
      "Siang Origin builds AI agents and automated workflows that answer customers, follow up leads and move data between your tools, with a person in charge where it matters. We build the apps, websites and marketing around them too.",
    heroPrimaryCta: "Automate my business",
    heroSecondaryCta: "See what we build",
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
    agentsEyebrow: "Agentic AI",
    agentsTitle: "From simple automation to AI that gets work done.",
    agentsText:
      "Not every task needs AI. We pick the simplest of these that does the job.",
    levels: [
      {
        title: "Workflow automation",
        description:
          "Fixed steps that run on their own. A form comes in, the record is saved, the team is told and the customer gets a reply.",
      },
      {
        title: "AI agents",
        description:
          "An assistant that understands a message written in everyday words, answers from your information and passes to a person when it should.",
      },
      {
        title: "Agentic AI",
        description:
          "Agents that plan several steps and use your tools to finish a task, within limits you set and with your approval where it counts.",
      },
    ],
    useCasesTitle: "What you can hand over",
    useCases: [
      {
        title: "Customer questions",
        description:
          "Replies on WhatsApp, Telegram or your website at any hour, with a person taking over the hard ones.",
      },
      {
        title: "Lead follow-up",
        description:
          "Ask the first questions, sort serious enquiries and put them in your CRM.",
      },
      {
        title: "Bookings and orders",
        description:
          "Take the details, confirm them and send reminders without retyping anything.",
      },
      {
        title: "Payment reminders",
        description:
          "Polite, timed messages for unpaid bills, which stop when a bill is marked paid.",
      },
      {
        title: "Reports",
        description:
          "Pull numbers from your tools and send a plain summary on a schedule.",
      },
      {
        title: "Internal assistant",
        description:
          "Let staff ask questions about your own documents and processes.",
      },
    ],
    agentsCta: "Tell us the task",
    servicesEyebrow: "Services",
    servicesTitle: "AI and automation first. Everything else to match.",
    servicesText:
      "Start with an AI agent or an automated workflow. Add the app, website or marketing around it when you need them, from the same team.",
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
          "Marketers, designers, developers and AI engineers under one roof. No juggling agencies, no lost hand-offs.",
      },
      {
        title: "Strategy before spend",
        description:
          "We start with your goals and numbers, so every rupee or dollar you invest has a job to do.",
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
      "We're a growing team from Arunachal Pradesh working where marketing, creativity and technology meet — for businesses next door and across the world.",
    aboutLink: "About the studio",
    faqEyebrow: "FAQ",
    faqTitle: "Questions, answered.",
    faqs: [
      {
        question: "What is the difference between automation, an AI agent and agentic AI?",
        answer:
          "Automation follows fixed steps. An AI agent understands everyday language and answers or acts on it. Agentic AI plans several steps and uses your tools to finish a task, within limits you set. Many businesses need only the first or second.",
      },
      {
        question: "Do you work with businesses outside Arunachal Pradesh?",
        answer:
          "Yes. We work with local businesses across Northeast India and with clients across India and internationally. Projects run remotely through video calls, shared workspaces and regular written updates.",
      },
      {
        question: "Can I hire you for just one service?",
        answer:
          "Absolutely. Many clients start with one thing — a website, an ad campaign, a chatbot — and add more as they see results. You only pay for what you need.",
      },
      {
        question: "How much does a project cost?",
        answer:
          "It depends on the scope. After a short discovery call we send a written proposal with either a fixed price or a monthly retainer, so you know exactly what you're paying for before anything starts.",
      },
      {
        question: "How long does it take?",
        answer:
          "A landing page can go live within days. A brand identity or business website usually takes a few weeks. Software and AI systems are planned in phases with clear milestones.",
      },
      {
        question: "Do you provide support after launch?",
        answer:
          "Yes. We offer website maintenance, hosting, marketing retainers and support plans so your site, campaigns and systems keep performing long after launch.",
      },
      {
        question: "Which industries do you work with?",
        answer:
          "Retail, hospitality, tourism, education, healthcare, real estate, e-commerce, startups and SaaS, among others. The fundamentals of growth are the same — we adapt the playbook to your market.",
      },
    ],
  },
  services: {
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
  },
  about: {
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
  },
  work: {
    metaDescription:
      "Selected apps, websites, automations and marketing campaigns by Siang Origin Technologies for local and international clients.",
    eyebrow: "Work",
    title: "Selected projects.",
    intro:
      "Apps, websites, AI systems and marketing campaigns we have built with our clients — and a few ventures of our own.",
  },
  careers: {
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
  },
  contact: {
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
  },
};

export type Sections = typeof defaults;
export type SectionKey = keyof Sections;

const meta = (label = "SEO description"): TextField => ({
  type: "textarea",
  key: "metaDescription",
  label,
  hint: "Shown in search results and link previews.",
  max: 300,
});

// A list shown as tags, stored as one comma-separated string.
const itemsField = (label: string): TextField => ({
  type: "textarea",
  key: "items",
  label,
  hint: "Comma-separated.",
  max: 2000,
});

// A repeatable title + description group, with optional extra fields.
const titled = (
  itemLabel: string,
  max: number,
  key: string,
  label: string,
  extra: SimpleField[] = []
): FieldDef => ({
  type: "group",
  key,
  label,
  itemLabel,
  max,
  fields: [
    { type: "text", key: "title", label: "Title", required: true },
    { type: "textarea", key: "description", label: "Description" },
    ...extra,
  ],
});

export const SECTIONS: Record<
  SectionKey,
  { title: string; description: string; path: string; fields: FieldDef[] }
> = {
  settings: {
    title: "Site settings",
    description: "Company details, contact info, SEO and the contact banner.",
    path: "/",
    fields: [
      { type: "heading", label: "Company" },
      { type: "text", key: "name", label: "Company name", required: true },
      { type: "text", key: "shortName", label: "Short name", hint: "Shown in the navbar.", required: true },
      { type: "text", key: "tagline", label: "Tagline" },
      {
        type: "logo",
        key: "logo",
        label: "Logo",
        hint: "SVG or transparent PNG, up to 1MB, without empty space around it. Press Save changes to publish. Browser tab icons don't change.",
      },
      { type: "text", key: "location", label: "Location" },
      { type: "email", key: "contactEmail", label: "Contact email", required: true },
      { type: "email", key: "careersEmail", label: "Careers email", required: true },
      { type: "heading", label: "Navigation" },
      {
        type: "group",
        key: "nav",
        label: "Menu links",
        itemLabel: "Link",
        max: 8,
        fields: [
          { type: "text", key: "label", label: "Label", required: true, max: 40 },
          {
            type: "link",
            key: "href",
            label: "Goes to",
            required: true,
            hint: "A page on this site like /about, or a full URL like https://…",
          },
        ],
      },
      { type: "text", key: "navCta", label: "Button label", required: true, max: 40 },
      {
        type: "link",
        key: "navCtaHref",
        label: "Button goes to",
        required: true,
        hint: "Menu links pointing to the same place are hidden on desktop next to the button.",
      },
      { type: "heading", label: "SEO" },
      meta("Default SEO description"),
      {
        type: "lines",
        key: "keywords",
        label: "Keywords",
        hint: "One per line. Services, places and terms people search for.",
      },
      {
        type: "lines",
        key: "socialProfiles",
        label: "Social profiles",
        hint: "Full URLs, one per line (LinkedIn, Instagram, X, GitHub…). Helps Google connect them to the company.",
      },
      {
        type: "text",
        key: "googleVerification",
        label: "Google Search Console code",
        hint: "Only the content value of the google-site-verification meta tag.",
        max: 100,
      },
      {
        type: "text",
        key: "bingVerification",
        label: "Bing Webmaster code",
        hint: "Only the content value of the msvalidate.01 meta tag.",
        max: 100,
      },
      { type: "heading", label: "Contact banner (home, about, work)" },
      { type: "text", key: "ctaTitle", label: "Title" },
      { type: "textarea", key: "ctaText", label: "Text" },
      { type: "text", key: "ctaButton", label: "Button label", required: true },
    ],
  },
  home: {
    title: "Home",
    description: "Hero, service map, process, reasons and FAQ.",
    path: "/",
    fields: [
      { type: "heading", label: "Hero" },
      { type: "text", key: "heroBadge", label: "Eyebrow" },
      { type: "text", key: "heroTitle", label: "Headline", required: true },
      { type: "text", key: "heroHighlight", label: "Headline highlight", hint: "Shown in brand colour after the headline." },
      { type: "textarea", key: "heroText", label: "Intro" },
      { type: "text", key: "heroPrimaryCta", label: "Primary button", required: true },
      { type: "text", key: "heroSecondaryCta", label: "Secondary button", required: true, hint: "Scrolls to the service map." },
      { type: "heading", label: "AI and automation" },
      { type: "text", key: "agentsEyebrow", label: "Eyebrow" },
      { type: "text", key: "agentsTitle", label: "Title" },
      { type: "textarea", key: "agentsText", label: "Text" },
      titled("Level", 3, "levels", "Levels"),
      { type: "text", key: "useCasesTitle", label: "Examples heading" },
      titled("Example", 6, "useCases", "Examples"),
      { type: "text", key: "agentsCta", label: "Button label", required: true },
      { type: "heading", label: "Service map" },
      { type: "text", key: "servicesEyebrow", label: "Eyebrow" },
      { type: "text", key: "servicesTitle", label: "Title" },
      { type: "textarea", key: "servicesText", label: "Text", hint: "The services themselves are edited under Services." },
      { type: "text", key: "servicesLink", label: "Link label" },
      { type: "heading", label: "Selected work" },
      { type: "text", key: "workEyebrow", label: "Eyebrow" },
      { type: "text", key: "workTitle", label: "Title" },
      { type: "text", key: "workLink", label: "Link label" },
      { type: "heading", label: "Process" },
      { type: "text", key: "processEyebrow", label: "Eyebrow" },
      { type: "text", key: "processTitle", label: "Title" },
      titled("Step", 6, "steps", "Steps"),
      { type: "heading", label: "Why us" },
      { type: "text", key: "whyEyebrow", label: "Eyebrow" },
      { type: "text", key: "whyTitle", label: "Title" },
      titled("Reason", 6, "reasons", "Reasons"),
      { type: "heading", label: "Studio introduction" },
      { type: "text", key: "aboutEyebrow", label: "Eyebrow" },
      { type: "textarea", key: "aboutText", label: "Text" },
      { type: "text", key: "aboutLink", label: "Link label" },
      { type: "heading", label: "FAQ" },
      { type: "text", key: "faqEyebrow", label: "Eyebrow" },
      { type: "text", key: "faqTitle", label: "Title" },
      {
        type: "group",
        key: "faqs",
        label: "Questions",
        itemLabel: "Question",
        max: 12,
        fields: [
          { type: "text", key: "question", label: "Question", required: true },
          { type: "textarea", key: "answer", label: "Answer", required: true },
        ],
      },
    ],
  },
  services: {
    title: "Services",
    description: "Pillars and the service catalogue, including each service's own page.",
    path: "/services",
    fields: [
      { type: "heading", label: "Header" },
      { type: "text", key: "eyebrow", label: "Eyebrow" },
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "intro", label: "Intro" },
      meta(),
      { type: "heading", label: "Pillars" },
      {
        type: "group",
        key: "pillars",
        label: "Pillars",
        itemLabel: "Pillar",
        max: SERVICE_PILLARS.length,
        fields: [
          {
            type: "select",
            key: "key",
            label: "Pillar",
            options: SERVICE_PILLARS,
          },
          { type: "text", key: "title", label: "Title", required: true },
          { type: "text", key: "question", label: "Question it answers" },
          { type: "textarea", key: "description", label: "Description" },
        ],
      },
      { type: "heading", label: "Catalogue" },
      {
        type: "group",
        key: "categories",
        label: "Services",
        itemLabel: "Service",
        max: 16,
        fields: [
          { type: "select", key: "pillar", label: "Pillar", options: SERVICE_PILLARS },
          { type: "select", key: "icon", label: "Icon", options: SERVICE_ICONS },
          {
            type: "text",
            key: "title",
            label: "Title",
            required: true,
            hint: "Also sets the page address, e.g. /services/ai-automation.",
          },
          { type: "text", key: "summary", label: "One-line pitch" },
          { type: "textarea", key: "description", label: "Description" },
          itemsField("What's included"),
          { ...itemsField("What you get"), key: "outcomes" },
          { type: "textarea", key: "idealFor", label: "Ideal for" },
        ],
      },
      { type: "heading", label: "Closing banner" },
      { type: "text", key: "ctaTitle", label: "Title" },
      { type: "textarea", key: "ctaText", label: "Text" },
    ],
  },
  about: {
    title: "About",
    description: "Story, principles and direction. Services come from the Services section.",
    path: "/about",
    fields: [
      { type: "heading", label: "Header" },
      { type: "text", key: "eyebrow", label: "Eyebrow" },
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "intro", label: "Intro" },
      meta(),
      { type: "heading", label: "Who we are" },
      { type: "text", key: "whoLabel", label: "Section label" },
      { type: "lines", key: "whoParagraphs", label: "Paragraphs", hint: "One paragraph per line." },
      { type: "heading", label: "What we do" },
      { type: "text", key: "whatLabel", label: "Section label" },
      { type: "heading", label: "How we think" },
      { type: "text", key: "thinkLabel", label: "Section label" },
      { type: "text", key: "thinkTitle", label: "Title" },
      { type: "textarea", key: "thinkText", label: "Text" },
      { type: "heading", label: "The journey" },
      { type: "text", key: "journeyLabel", label: "Section label" },
      { type: "text", key: "journeyTitle", label: "Title" },
      { type: "textarea", key: "journeyText", label: "Text" },
    ],
  },
  work: {
    title: "Work",
    description: "Header of the work page. Projects are edited under Projects.",
    path: "/work",
    fields: [
      { type: "text", key: "eyebrow", label: "Eyebrow" },
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "intro", label: "Intro" },
      meta(),
    ],
  },
  careers: {
    title: "Careers",
    description: "Careers page text. Roles are edited under Jobs.",
    path: "/careers",
    fields: [
      { type: "heading", label: "Header" },
      { type: "text", key: "eyebrow", label: "Eyebrow" },
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "intro", label: "Intro" },
      meta(),
      { type: "heading", label: "Positions" },
      { type: "text", key: "listTitle", label: "List heading" },
      { type: "text", key: "emptyText", label: "Text when no roles are open" },
      { type: "heading", label: "Open application box" },
      { type: "text", key: "openEyebrow", label: "Eyebrow" },
      { type: "text", key: "openTitle", label: "Title" },
      { type: "textarea", key: "openText", label: "Text" },
    ],
  },
  contact: {
    title: "Contact",
    description: "Contact page text and form messages.",
    path: "/contact",
    fields: [
      { type: "heading", label: "Header" },
      { type: "text", key: "eyebrow", label: "Eyebrow" },
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "intro", label: "Intro" },
      meta(),
      { type: "heading", label: "Form" },
      { type: "text", key: "messageLabel", label: "Message field label", required: true },
      { type: "text", key: "messagePlaceholder", label: "Message placeholder" },
      { type: "text", key: "successTitle", label: "Success title", required: true },
      { type: "textarea", key: "successText", label: "Success text" },
    ],
  },
};

export function isSectionKey(value: unknown): value is SectionKey {
  return typeof value === "string" && Object.hasOwn(SECTIONS, value);
}

export function sectionDefaults<K extends SectionKey>(key: K): Sections[K] {
  return structuredClone(defaults[key]);
}

const limit = (field: SimpleField) =>
  field.type === "select"
    ? 50
    : field.max ?? (field.type === "textarea" ? 5000 : 300);

function cleanSimple(field: SimpleField, value: unknown, fallback: unknown) {
  if (typeof value !== "string") return fallback;

  if (field.type === "select") {
    return field.options.includes(value) ? value : fallback;
  }

  return value.trim().slice(0, limit(field));
}

// Coerces stored or submitted data into the section's shape. Missing or
// malformed values fall back to the defaults, so old rows keep working
// when fields are added.
export function normalizeSection<K extends SectionKey>(
  key: K,
  raw: unknown
): Sections[K] {
  const base = sectionDefaults(key) as Record<string, unknown>;
  const input =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  for (const field of SECTIONS[key].fields) {
    if (field.type === "heading") continue;

    const value = input[field.key];
    const fallback = base[field.key];

    if (field.type === "logo") {
      base[field.key] = isLogoPath(value) ? value : fallback;
    } else if (field.type === "lines") {
      base[field.key] = Array.isArray(value)
        ? value
            .filter((line): line is string => typeof line === "string")
            .map((line) => line.trim().slice(0, 2000))
            .filter(Boolean)
            .slice(0, 100)
        : fallback;
    } else if (field.type === "group") {
      base[field.key] = Array.isArray(value)
        ? value
            .filter((item) => item && typeof item === "object")
            .slice(0, field.max ?? 20)
            .map((item) =>
              Object.fromEntries(
                field.fields.map((sub) => [
                  sub.key,
                  cleanSimple(
                    sub,
                    (item as Record<string, unknown>)[sub.key],
                    sub.type === "select" ? sub.options[0] : ""
                  ),
                ])
              )
            )
        : fallback;
    } else {
      base[field.key] = cleanSimple(field, value, fallback);
    }
  }

  return base as Sections[K];
}

const LINK_PATTERN = /^(?:\/(?!\/)[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+)$/i;

export function isExternalLink(href: string) {
  return /^(?:https?:|mailto:)/i.test(href);
}

function fieldError(field: SimpleField, value: string, prefix = "") {
  if (field.type === "select") return null;

  if (field.required && !value) {
    return `${prefix}${field.label} is required.`;
  }

  if (
    field.type === "email" &&
    value &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  ) {
    return `${prefix}${field.label} must be a valid email address.`;
  }

  if (field.type === "link" && value && !LINK_PATTERN.test(value)) {
    return `${prefix}${field.label} must start with "/" (a page on this site), "https://" or "mailto:".`;
  }

  return null;
}

// Returns an error message for missing required fields or bad emails.
export function validateSection(key: SectionKey, data: unknown) {
  const values = data as Record<string, ContentValue>;

  for (const field of SECTIONS[key].fields) {
    if (
      field.type === "heading" ||
      field.type === "lines" ||
      field.type === "logo"
    ) {
      continue;
    }

    if (field.type === "group") {
      const items = values[field.key] as Record<string, string>[];

      for (const [index, item] of items.entries()) {
        for (const sub of field.fields) {
          const error = fieldError(
            sub,
            item[sub.key] ?? "",
            `${field.itemLabel} ${index + 1}: `
          );
          if (error) return error;
        }
      }
      continue;
    }

    const error = fieldError(field, values[field.key] as string);
    if (error) return error;
  }

  return null;
}

// Splits a comma-separated items field into tags.
export function splitItems(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

// Anchor id for a service on the services page ("AI & Automation" → "ai-automation").
export function serviceSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type Service = Sections["services"]["categories"][number];

// Services grouped under their pillars, in pillar order. Services whose
// pillar isn't listed are collected at the end so none go missing.
export function servicesByPillar(content: Sections["services"]) {
  const known = new Set(content.pillars.map((pillar) => pillar.key));
  const groups = content.pillars.map((pillar) => ({
    ...pillar,
    services: content.categories.filter(
      (service) => service.pillar === pillar.key
    ),
  }));
  const rest = content.categories.filter(
    (service) => !known.has(service.pillar)
  );

  if (rest.length) {
    groups.push({
      key: "more",
      title: "More services",
      question: "",
      description: "",
      services: rest,
    });
  }

  return groups.filter((group) => group.services.length > 0);
}

export function findService(content: Sections["services"], slug: string) {
  return content.categories.find(
    (service) => serviceSlug(service.title) === slug
  );
}

// Link to the contact form with services preselected and the page the
// visitor came from, both recorded on the enquiry.
export function contactHref({
  services = [],
  from,
}: {
  services?: string[];
  from?: string;
} = {}) {
  const search = new URLSearchParams();
  for (const slug of services) search.append("service", slug);
  if (from) search.set("from", from);

  const query = search.toString();
  return `/contact${query ? `?${query}` : ""}`;
}
