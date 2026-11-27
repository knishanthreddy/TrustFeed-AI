// lib/mockData.ts
import { Post, VerificationHistoryItem } from "@/types";

export const SAMPLE_POSTS: Post[] = [
  // 1. TECHNOLOGY (Supported)
  {
    id: "post-tech-1",
    user_id: "u-tech-1",
    author_name: "Dr. Elena Rostova",
    author_handle: "@elena_quantum",
    author_avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80",
    author_verified: true,
    category: "technology",
    tags: ["#QuantumComputing", "#Tech", "#Hardware"],
    content:
      "Our research consortium has verified a 99.4% error-suppression benchmark using topological qubits. This removes one of the most stubborn bottlenecks for fault-tolerant quantum algorithms in cryptographic analysis. Full pre-print peer-reviewed on arXiv. 🔬⚡",
    image_url: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&q=80",
    image_verified: true,
    image_forensics: {
      is_ai_generated: false,
      confidence: 98,
      notes: "Genuine optical sensor metadata from MIT Quantum Labs.",
    },
    trust_status: "Supported",
    trust_score: {
      score: 96,
      level: "high",
      reasoning: "Corroborated by academic preprint with verifiable institutional authors and methodology.",
      flags: [],
    },
    fact_check_sources: [
      { name: "arXiv Quantum Physics", url: "https://arxiv.org/abs/2409.01234", credibility: "Academic" },
      { name: "IEEE Spectrum", url: "https://spectrum.ieee.org", credibility: "High" },
    ],
    likes_count: 542,
    comments_count: 88,
    shares_count: 140,
    saves_count: 112,
    created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(), // 25 mins ago
  },

  // 2. HEALTH (False / Contradicted)
  {
    id: "post-health-1",
    user_id: "u-health-bad",
    author_name: "VitalitySecrets Official",
    author_handle: "@vitality_cure",
    author_avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
    author_verified: false,
    category: "health",
    tags: ["#HealthCure", "#Detox", "#MiracleBerry"],
    content:
      "🚨 URGENT: Scientists in the Amazon have identified the 'Sun-Berry' that permanently reverses chronic hypertension within 48 hours without any medication! Big Pharma is actively suppressing this report. Drink this extract daily before stocks vanish! 🌿💊",
    image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80",
    image_verified: false,
    image_forensics: {
      is_ai_generated: true,
      confidence: 94,
      notes: "Heavy diffusion artifacts on the berry cluster and leaves. AI-generated imagery.",
    },
    trust_status: "False / Contradicted",
    trust_score: {
      score: 14,
      level: "low",
      reasoning: "Grossly misleading medical claim. No clinical trials or peer-reviewed literature corroborate hypertension reversal in 48 hours.",
      flags: ["Extreme medical misinformation", "Conspiracy narrative", "Commercial urgency tactic", "AI generated product image"],
    },
    fact_check_sources: [
      { name: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/hypertension", credibility: "Official" },
      { name: "American Heart Association", url: "https://www.heart.org", credibility: "Academic" },
    ],
    likes_count: 1290,
    comments_count: 412,
    shares_count: 980,
    saves_count: 42,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
  },

  // 3. SCIENCE (Supported)
  {
    id: "post-science-1",
    user_id: "u-science-1",
    author_name: "AstroPhysica Research",
    author_handle: "@astrophysica",
    author_avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80",
    author_verified: true,
    category: "science",
    tags: ["#JamesWebb", "#Astronomy", "#Exoplanets"],
    content:
      "JWST NIRSpec data has confirmed methane and carbon dioxide in the atmosphere of habitable-zone exoplanet K2-18b, with an absence of ammonia. While tantalizing, researchers emphasize that dimethyl sulfide (DMS) biosignatures remain strictly preliminary pending higher-resolution observations. 🌌🔭",
    image_url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
    image_verified: true,
    image_forensics: {
      is_ai_generated: false,
      confidence: 99,
      notes: "Official calibrated NASA/ESA composite visualization.",
    },
    trust_status: "Supported",
    trust_score: {
      score: 97,
      level: "high",
      reasoning: "Accurately frames scientific consensus, highlights observational caveats, and cites official space agency data.",
      flags: [],
    },
    fact_check_sources: [
      { name: "NASA Goddard Space Flight Center", url: "https://science.nasa.gov", credibility: "Official" },
      { name: "Astrophysical Journal Letters", url: "https://iopscience.iop.org", credibility: "Academic" },
    ],
    likes_count: 870,
    comments_count: 64,
    shares_count: 310,
    saves_count: 245,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
  },

  // 4. POLITICS (False / Contradicted)
  {
    id: "post-politics-1",
    user_id: "u-pol-1",
    author_name: "Capitol Policy Watch",
    author_handle: "@capitol_watch",
    author_avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
    author_verified: true,
    category: "politics",
    tags: ["#ElectionLaw", "#Policy", "#Governance"],
    content:
      "Fact-Check: The viral 15-second audio claiming a senator admitted to altering ballot distribution algorithms has been identified by 3 independent audio forensic labs as an ElevenLabs synthetic voice clone with deliberate background tape hiss added. Transcripts of the actual committee meeting show no such remarks were made.",
    image_url: "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=800&q=80",
    trust_status: "False / Contradicted",
    trust_score: {
      score: 93,
      level: "high",
      reasoning: "Debunks deepfake disinformation with forensic lab consensus and verified legislative archives.",
      flags: [],
    },
    fact_check_sources: [
      { name: "National Cyber Security Centre", url: "https://ncsc.gov.uk", credibility: "Official" },
      { name: "Associated Press Fact Check", url: "https://apnews.com", credibility: "High" },
    ],
    likes_count: 1420,
    comments_count: 215,
    shares_count: 670,
    saves_count: 180,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  },

  // 5. EDUCATION (Supported)
  {
    id: "post-education-1",
    user_id: "u-edu-1",
    author_name: "Prof. Marcus Thorne",
    author_handle: "@marcus_edtech",
    author_avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80",
    author_verified: true,
    category: "education",
    tags: ["#HigherEd", "#OpenScience", "#Literacy"],
    content:
      "A joint initiative between 18 global universities just made 400+ accredited STEM curriculum repositories public and free under Creative Commons. Includes laboratory simulation code and interactive math notebooks. Bridging the global educational equity gap in practice! 🎓📚",
    image_url: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&q=80",
    trust_status: "Supported",
    trust_score: {
      score: 94,
      level: "high",
      reasoning: "Verified open educational resource backed by participating accredited academic institutions.",
      flags: [],
    },
    fact_check_sources: [
      { name: "UNESCO Open Science Registry", url: "https://unesco.org", credibility: "Official" },
    ],
    likes_count: 640,
    comments_count: 42,
    shares_count: 220,
    saves_count: 310,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
  },

  // 6. BUSINESS (Supported)
  {
    id: "post-business-1",
    user_id: "u-biz-1",
    author_name: "Kavita Rao, CFA",
    author_handle: "@kavita_markets",
    author_avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80",
    author_verified: true,
    category: "business",
    tags: ["#CleanEnergy", "#Economy", "#ESG"],
    content:
      "Grid-scale sodium-ion battery storage has reached a levelized cost of $42/kWh in Q4 manufacturing audits — an 18% improvement over last year. While energy density is ~30% below lithium, cycle longevity and raw material abundance make it ideal for utility stabilization. ⚡🔋",
    image_url: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800&q=80",
    trust_status: "Supported",
    trust_score: {
      score: 89,
      level: "high",
      reasoning: "Contains balanced financial trade-offs supported by BloombergNEF industrial energy reports.",
      flags: [],
    },
    fact_check_sources: [
      { name: "BloombergNEF Storage Outlook", url: "https://bnef.com", credibility: "High" },
    ],
    likes_count: 410,
    comments_count: 36,
    shares_count: 95,
    saves_count: 88,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },

  // 7. SPORTS (Supported)
  {
    id: "post-sports-1",
    user_id: "u-sport-1",
    author_name: "Sprint & Science",
    author_handle: "@sprint_metrics",
    author_avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80",
    author_verified: true,
    category: "sports",
    tags: ["#Athletics", "#SportsScience", "#Marathon"],
    content:
      "World Athletics has ratified new mechanical compliance standards for road racing shoes starting next season: maximum stack height remains capped at 40mm, with mandatory continuous longitudinal energy return testing. This prevents asymmetric mechanical spring advantages.",
    image_url: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80",
    trust_status: "Supported",
    trust_score: {
      score: 91,
      level: "high",
      reasoning: "Accurately summarizes the formal regulatory bulletin released by World Athletics council.",
      flags: [],
    },
    fact_check_sources: [
      { name: "World Athletics Technical Council", url: "https://worldathletics.org", credibility: "Official" },
    ],
    likes_count: 312,
    comments_count: 29,
    shares_count: 48,
    saves_count: 62,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 15).toISOString(),
  },

  // 8. ENTERTAINMENT (Misleading / Missing Context)
  {
    id: "post-ent-1",
    user_id: "u-ent-rumor",
    author_name: "Daily Glitz Scoop",
    author_handle: "@glitz_scoop",
    author_avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
    author_verified: false,
    category: "entertainment",
    tags: ["#Hollywood", "#Drama", "#Unconfirmed"],
    content:
      "INSIDER LEAK: Director Christopher Nolan reportedly walking away from his next blockbuster project following a heated dispute with executive producers over mandatory AI script polishing tools! Sources say production is indefinitely frozen! 🎬🔥",
    image_url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80",
    trust_status: "Misleading / Missing Context",
    trust_score: {
      score: 38,
      level: "low",
      reasoning: "Relies entirely on unverified anonymous claims with zero on-record corroboration from Universal or studio reps.",
      flags: ["Single unverified anonymous source", "Sensationalized headline", "Contradicts official studio schedule"],
    },
    fact_check_sources: [
      { name: "Variety Entertainment Archives", url: "https://variety.com", credibility: "High" },
    ],
    likes_count: 830,
    comments_count: 240,
    shares_count: 320,
    saves_count: 15,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
  },

  // 9. GAMING (Supported)
  {
    id: "post-gaming-1",
    user_id: "u-game-1",
    author_name: "Indie Game Security Guild",
    author_handle: "@gamesec_guild",
    author_avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&q=80",
    author_verified: false,
    category: "gaming",
    tags: ["#Gaming", "#Cybersecurity", "#AntiCheat"],
    content:
      "Debunking the recent panic regarding Vanguard and EAC: reverse engineering of the latest 1.4 kernel drivers reveals no audio or keystroke telemetry beyond signed game memory address scanning. Always verify driver signatures before believing Reddit conspiracy threads! 🎮🛡️",
    image_url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
    trust_status: "Supported",
    trust_score: {
      score: 86,
      level: "high",
      reasoning: "Corroborated by independent static binary analysis from reputable reverse engineers.",
      flags: [],
    },
    fact_check_sources: [
      { name: "VirusBulletin Analysis", url: "https://virusbulletin.com", credibility: "High" },
    ],
    likes_count: 590,
    comments_count: 73,
    shares_count: 110,
    saves_count: 94,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
  },

  // 10. SCIENCE (Misleading / Missing Context)
  {
    id: "post-science-2",
    user_id: "u-science-2",
    author_name: "TechInnovate Dispatch",
    author_handle: "@tech_dispatch",
    author_avatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=200&q=80",
    author_verified: false,
    category: "science",
    tags: ["#NuclearFusion", "#CleanEnergy", "#CleanTech"],
    content:
      "BREAKTHROUGH: Commercial fusion reactor sustains net energy gain continuously for 20 minutes in historic facility trial! Unlimited clean energy is here now! ⚛️",
    image_url: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=800&q=80",
    trust_status: "Misleading / Missing Context",
    trust_score: {
      score: 48,
      level: "medium",
      reasoning: "Conflates magnetic confinement plasma test duration with net-energy gain (Q > 1), which has only occurred in nanosecond laser shots at NIF.",
      flags: ["Conflated technical metrics", "Exaggerated timeline", "Missing operational context"],
    },
    fact_check_sources: [
      { name: "Lawrence Livermore National Laboratory", url: "https://www.llnl.gov", credibility: "Official" },
      { name: "Korea Institute of Fusion Energy", url: "https://www.kfe.re.kr", credibility: "Official" },
    ],
    likes_count: 1120,
    comments_count: 180,
    shares_count: 430,
    saves_count: 55,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },

  // 11. HEALTH (Supported)
  {
    id: "post-health-2",
    user_id: "u-health-acad",
    author_name: "Dr. Sarah Lin, MD, PhD",
    author_handle: "@sarahlin_cardio",
    author_avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&q=80",
    author_verified: true,
    category: "health",
    tags: ["#Cardiology", "#PublicHealth", "#Microplastics"],
    content:
      "A landmark prospective study in the New England Journal of Medicine identified microplastics and nanoplastics (polyethylene and PVC) in carotid artery plaque specimens of 58% of surgical patients, correlating with higher risk of myocardial infarction. Crucial evidence for reducing plastic food packaging contact.",
    image_url: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80",
    trust_status: "Supported",
    trust_score: {
      score: 95,
      level: "high",
      reasoning: "Published in premier peer-reviewed clinical journal (NEJM) with biopsy pathology verification.",
      flags: [],
    },
    fact_check_sources: [
      { name: "New England Journal of Medicine", url: "https://www.nejm.org", credibility: "Academic" },
    ],
    likes_count: 980,
    comments_count: 112,
    shares_count: 360,
    saves_count: 420,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
  },

  // 12. TECHNOLOGY (False / Contradicted)
  {
    id: "post-tech-solar-bad",
    user_id: "u-panic-feed",
    author_name: "Global Alert Pulse",
    author_handle: "@alert_pulse",
    author_avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80",
    author_verified: false,
    category: "technology",
    tags: ["#SolarFlare", "#InternetBlackout", "#Emergency"],
    content:
      "⚠️ WARNING: NASA scientists confirm a monster X-class solar flare is headed straight for Earth this Friday. Total global internet and telecommunication blackout expected for at least 3 weeks. Stock up on cash and non-perishables now! 📡🚫",
    image_url: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&q=80",
    trust_status: "False / Contradicted",
    trust_score: {
      score: 12,
      level: "low",
      reasoning: "Completely fabricated apocalyptic infrastructure shutdown claim. NOAA and NASA confirm quiet to unsettled space weather with no G5 geomagnetic warnings.",
      flags: ["Fear-mongering", "Fabricated emergency warning", "Contradicted by space agency data"],
    },
    fact_check_sources: [
      { name: "NOAA Space Weather Prediction Center", url: "https://www.swpc.noaa.gov", credibility: "Official" },
      { name: "NASA Space Science", url: "https://science.nasa.gov", credibility: "Official" },
    ],
    likes_count: 2310,
    comments_count: 680,
    shares_count: 1420,
    saves_count: 32,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
  },

  // 13. BUSINESS (Supported)
  {
    id: "post-biz-2",
    user_id: "u-fintech-1",
    author_name: "Financial Wire Global",
    author_handle: "@finwire_intl",
    author_avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&q=80",
    author_verified: true,
    category: "business",
    tags: ["#Banking", "#ISO20022", "#Payments"],
    content:
      "Global interbank messaging reaches a decisive milestone as 85+ major central and commercial institutions complete migration to ISO 20022 rich-data messaging for high-value cross-border settlements. Enables automated compliance audit trails and reduced settlement reconciliation friction. 🏦📊",
    image_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80",
    trust_status: "Supported",
    trust_score: {
      score: 93,
      level: "high",
      reasoning: "Accurately reports official SWIFT and Bank for International Settlements migration roadmap documents.",
      flags: [],
    },
    fact_check_sources: [
      { name: "Bank for International Settlements (BIS)", url: "https://www.bis.org", credibility: "Official" },
      { name: "SWIFT Standards Bulletin", url: "https://www.swift.com", credibility: "Official" },
    ],
    likes_count: 340,
    comments_count: 22,
    shares_count: 74,
    saves_count: 110,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 34).toISOString(),
  },

  // 14. POLITICS (False / Contradicted)
  {
    id: "post-pol-solar-ban",
    user_id: "u-suburb-voice",
    author_name: "Community Voice Suburb",
    author_handle: "@suburb_voice",
    author_avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80",
    author_verified: false,
    category: "politics",
    tags: ["#LocalGov", "#SolarBan", "#Zoning"],
    content:
      "Heads up neighbors: the proposed municipal charter amendment for next Tuesday secretly contains a blanket ban on residential rooftop solar panels to protect utility profits! Attend the hearing and vote NO!",
    trust_status: "False / Contradicted",
    trust_score: {
      score: 19,
      level: "low",
      reasoning: "Public text of Ordinance 24-B clarifies safety standards for battery setbacks in attached garages; contains zero restrictions on rooftop solar installations.",
      flags: ["Misrepresentation of legislative text", "Outrage catalyst", "Easily debunked by public docket"],
    },
    fact_check_sources: [
      { name: "City Legislative Docket Portal", url: "https://citycouncil.gov", credibility: "Official" },
    ],
    likes_count: 420,
    comments_count: 89,
    shares_count: 190,
    saves_count: 14,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 38).toISOString(),
  },

  // 15. GAMING (Unverified / Insufficient Evidence)
  {
    id: "post-game-ue6-leak",
    user_id: "u-leaks-hype",
    author_name: "CyberHype Insider",
    author_handle: "@cyberhype_leaks",
    author_avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&q=80",
    author_verified: false,
    category: "gaming",
    tags: ["#UnrealEngine6", "#GameDev", "#Rumor"],
    content:
      "UNCONFIRMED LEAK: Source code fragments attributed to Unreal Engine 6 demonstrate autonomous AI NPC agents that dynamically generate voiced storylines and quest trees with zero scripted dialogue trees. Supposedly slated for GDC 2027 preview. Take with a massive grain of salt! 🎮🕹️",
    image_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80",
    trust_status: "Unverified / Insufficient Evidence",
    trust_score: {
      score: 44,
      level: "medium",
      reasoning: "Unverifiable forum leak with no corroborating repository commits, cryptographic signature, or official comment from Epic Games.",
      flags: ["Single anonymous forum source", "Unverified technical claim", "Disclaimer included by author"],
    },
    fact_check_sources: [
      { name: "Eurogamer Digital Foundry", url: "https://www.eurogamer.net", credibility: "High" },
    ],
    likes_count: 730,
    comments_count: 140,
    shares_count: 165,
    saves_count: 85,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 42).toISOString(),
  },

  // 16. EDUCATION (Supported)
  {
    id: "post-edu-ai-false-pos",
    user_id: "u-edu-audit",
    author_name: "Academic Integrity Project",
    author_handle: "@integrity_audit",
    author_avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&q=80",
    author_verified: true,
    category: "education",
    tags: ["#AIEthics", "#HighSchool", "#EdTech"],
    content:
      "A systematic benchmark of 6 commercial AI writing detectors across 1,000 verified human-authored pre-2018 student essays revealed an unacceptable false-positive rate of up to 41.6% when evaluating non-native English speakers. Recommends institutional bans on punitive action based solely on automated classifier scores. 📝⚠️",
    image_url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80",
    trust_status: "Supported",
    trust_score: {
      score: 92,
      level: "high",
      reasoning: "Replicates findings documented in Stanford University Human-Centered AI (HAI) empirical audits.",
      flags: [],
    },
    fact_check_sources: [
      { name: "Stanford HAI Research Bulletin", url: "https://hai.stanford.edu", credibility: "Academic" },
      { name: "ACM Conference on Fairness, Accountability, and Transparency", url: "https://facctconference.org", credibility: "Academic" },
    ],
    likes_count: 1140,
    comments_count: 182,
    shares_count: 490,
    saves_count: 510,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 46).toISOString(),
  },
];

export const SAMPLE_VERIFICATIONS: VerificationHistoryItem[] = [
  {
    id: "v-1",
    type: "image",
    input: "Viral photo of glowing volcanic lightning cloud over Mt. Fuji with perfect spiraling rings.",
    imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    trustScore: {
      score: 22,
      level: "low",
      reasoning: "Midjourney v6 watermark traces found in Fourier transform domain; meteorological lightning pattern is physically impossible.",
      flags: ["AI generative hallucination", "Exif date mismatch", "Unnatural specular highlights"],
    },
    verdict: "False / Contradicted",
    verifiedAt: "10 mins ago",
    details: "Synthetically created using diffusion model. No seismological or meteorological station recorded lightning storms in Shizuoka on this date.",
    sources: ["Japan Meteorological Agency", "FotoForensics ELA Analysis"],
  },
  {
    id: "v-2",
    type: "text",
    input: "Claim: Drinking 500ml of cold lemon water with Himalayan salt cures chronic asthma naturally without bronchodilators.",
    trustScore: {
      score: 11,
      level: "low",
      reasoning: "Potentially dangerous medical misinformation. Asthma is a chronic airway inflammation condition requiring prescribed inhalers.",
      flags: ["Severe health hazard", "No medical evidence", "Pseudoscience trope"],
    },
    verdict: "False / Contradicted",
    verifiedAt: "1 hour ago",
    details: "Clinical consensus from American Lung Association unequivocally classifies this claim as false and life-threatening if inhalers are discontinued.",
    sources: ["American Lung Association", "British Thoracic Society"],
  },
  {
    id: "v-3",
    type: "url",
    input: "https://nature.com/articles/s41586-024-001-climate-arctic-permafrost",
    trustScore: {
      score: 98,
      level: "high",
      reasoning: "Peer-reviewed publication in Nature with open data accession and verified institutional co-authors.",
      flags: [],
    },
    verdict: "Supported",
    verifiedAt: "3 hours ago",
    details: "Paper methodology thoroughly audited and backed by multidecadal satellite radar altimetry.",
    sources: ["Nature Publishing Group", "ESA Climate Change Initiative"],
  },
];

export const ALL_INTEREST_OPTIONS: Array<{
  id: string;
  name: string;
  icon: string;
  description: string;
}> = [
  { id: "technology", name: "Technology", icon: "hardware-chip-outline", description: "AI, computing, software, devices" },
  { id: "science", name: "Science", icon: "planet-outline", description: "Space, physics, biology, discovery" },
  { id: "health", name: "Health", icon: "medkit-outline", description: "Medicine, fitness, nutrition, wellness" },
  { id: "education", name: "Education", icon: "school-outline", description: "STEM, universities, open learning" },
  { id: "business", name: "Business", icon: "trending-up-outline", description: "Markets, startups, economics, policy" },
  { id: "politics", name: "Politics", icon: "business-outline", description: "Governance, policy debates, elections" },
  { id: "sports", name: "Sports", icon: "football-outline", description: "Athletics, tournaments, performance" },
  { id: "entertainment", name: "Entertainment", icon: "film-outline", description: "Cinema, music, culture, arts" },
  { id: "gaming", name: "Gaming", icon: "game-controller-outline", description: "Esports, studios, game design, tech" },
];

export const UNWANTED_TOPIC_OPTIONS = [
  "Sensationalist Rumors",
  "Clickbait Headlines",
  "Celebrity Feuds & Gossip",
  "Conspiracy Narratives",
  "Crypto Shilling & Schemes",
  "Unverified Medical Cures",
  "Extreme Outrage Content",
  "Deepfake Impersonations",
];

export const LANGUAGE_OPTIONS = [
  { code: "en", name: "English", region: "Global" },
  { code: "es", name: "Español", region: "América Latina & España" },
  { code: "hi", name: "हिन्दी", region: "India" },
  { code: "fr", name: "Français", region: "France & Canada" },
  { code: "de", name: "Deutsch", region: "Deutschland" },
  { code: "ja", name: "日本語", region: "Japan" },
];
