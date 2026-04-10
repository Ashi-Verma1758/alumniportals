import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { createClient } from "@supabase/supabase-js";

const DEMO_PASSWORD = "AlumniDemo123!";
const ENV_FILE = resolve(process.cwd(), ".env.local");

const demoUsers = [
  {
    name: "Maya Sharma",
    email: "maya.sharma.demo@alumni-portal.dev",
    batch: 2012,
    company: "Northstar Ventures",
    skills: ["Product Strategy", "Mentorship", "Fundraising"],
    bio: "Leads early-stage product bets and enjoys mentoring founders and student builders navigating their first zero-to-one role.",
  },
  {
    name: "Arjun Patel",
    email: "arjun.patel.demo@alumni-portal.dev",
    batch: 2014,
    company: "Atlas Labs",
    skills: ["React", "Engineering Leadership", "Platform"],
    bio: "Engineering director focused on frontend platforms, developer velocity, and helping alumni teams scale without losing product quality.",
  },
  {
    name: "Neha Menon",
    email: "neha.menon.demo@alumni-portal.dev",
    batch: 2016,
    company: "Pine & Peak Design",
    skills: ["Design Systems", "UX Research", "Brand"],
    bio: "Design systems lead who loves turning messy product surfaces into calm, consistent experiences and mentoring designers early in their careers.",
  },
  {
    name: "Rohan Kulkarni",
    email: "rohan.kulkarni.demo@alumni-portal.dev",
    batch: 2011,
    company: "Meridian HealthTech",
    skills: ["Data", "AI", "Healthcare"],
    bio: "Builds practical AI products for clinical teams and regularly helps alumni break into data-heavy product and engineering roles.",
  },
  {
    name: "Ananya Bose",
    email: "ananya.bose.demo@alumni-portal.dev",
    batch: 2018,
    company: "Bridgewater Media",
    skills: ["Growth", "Community", "Content"],
    bio: "Growth marketer who scales communities through strong storytelling, warm introductions, and high-signal alumni programming.",
  },
  {
    name: "Karan Verma",
    email: "karan.verma.demo@alumni-portal.dev",
    batch: 2009,
    company: "Summit Capital",
    skills: ["Finance", "Operations", "Career Coaching"],
    bio: "Operator-turned-investor who enjoys coaching alumni on transitions into consulting, finance, and strategic operating roles.",
  },
  {
    name: "Ishita Rao",
    email: "ishita.rao.demo@alumni-portal.dev",
    batch: 2013,
    company: "Bluegrain Analytics",
    skills: ["Business Intelligence", "SQL", "Analytics"],
    bio: "Analytics leader who helps teams make sharper decisions with clean dashboards, crisp metrics, and practical data storytelling.",
  },
  {
    name: "Dev Malhotra",
    email: "dev.malhotra.demo@alumni-portal.dev",
    batch: 2015,
    company: "CloudHarbor Systems",
    skills: ["DevOps", "AWS", "Reliability"],
    bio: "Platform engineer focused on resilient cloud systems, incident learning, and mentoring developers moving into infrastructure work.",
  },
  {
    name: "Sneha Kapoor",
    email: "sneha.kapoor.demo@alumni-portal.dev",
    batch: 2017,
    company: "Studio Current",
    skills: ["UX Writing", "Content Design", "Research"],
    bio: "Content designer who simplifies complex workflows and loves helping product teams communicate with more clarity and empathy.",
  },
  {
    name: "Aditya Sen",
    email: "aditya.sen.demo@alumni-portal.dev",
    batch: 2010,
    company: "Forge Mobility",
    skills: ["Operations", "Supply Chain", "Leadership"],
    bio: "Operations executive building durable systems for fast-moving businesses and advising alumni on scaling teams under pressure.",
  },
  {
    name: "Pooja Nair",
    email: "pooja.nair.demo@alumni-portal.dev",
    batch: 2019,
    company: "Lattice Learning",
    skills: ["Customer Success", "EdTech", "Partnerships"],
    bio: "Customer success manager who turns product feedback into strong retention loops and meaningful long-term community relationships.",
  },
  {
    name: "Vikram Sethi",
    email: "vikram.sethi.demo@alumni-portal.dev",
    batch: 2008,
    company: "Oak Ridge Consulting",
    skills: ["Consulting", "Strategy", "Transformation"],
    bio: "Strategy consultant supporting digital transformation work and coaching alumni on case interviews, executive presence, and career pivots.",
  },
  {
    name: "Tanya Ghosh",
    email: "tanya.ghosh.demo@alumni-portal.dev",
    batch: 2020,
    company: "BrightLoop Health",
    skills: ["Product Management", "Healthcare", "Roadmapping"],
    bio: "Product manager working at the intersection of healthcare and technology with a strong interest in mentorship and career exploration.",
  },
  {
    name: "Rahul Chawla",
    email: "rahul.chawla.demo@alumni-portal.dev",
    batch: 2012,
    company: "CircuitPeak Robotics",
    skills: ["Embedded Systems", "Robotics", "Hardware"],
    bio: "Hardware engineer building robotics products and happy to help alumni navigating embedded systems, prototyping, and applied engineering roles.",
  },
  {
    name: "Meera Iyer",
    email: "meera.iyer.demo@alumni-portal.dev",
    batch: 2016,
    company: "Harbor Legal",
    skills: ["Legal Ops", "Compliance", "Negotiation"],
    bio: "Legal operations specialist who partners closely with product and business teams to keep fast growth grounded in strong process.",
  },
  {
    name: "Siddharth Jain",
    email: "siddharth.jain.demo@alumni-portal.dev",
    batch: 2011,
    company: "Fieldstone Energy",
    skills: ["Sustainability", "Program Management", "Energy"],
    bio: "Program manager in the energy sector who enjoys connecting alumni around climate, infrastructure, and cross-functional leadership work.",
  },
].map((user, index) => ({
  ...user,
  avatar_url: `https://i.pravatar.cc/300?img=${index + 11}`,
}));

function readEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return {};
  }

  return readFileSync(filePath, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .reduce((env, line) => {
      const equalsIndex = line.indexOf("=");
      if (equalsIndex === -1 || line.trim().startsWith("#")) {
        return env;
      }

      const key = line.slice(0, equalsIndex).trim();
      const value = line.slice(equalsIndex + 1).trim();
      env[key] = value;
      return env;
    }, {});
}

function resolveServiceRoleKey(projectRef) {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return process.env.SUPABASE_SERVICE_ROLE_KEY;
  }

  const apiKeysJson = execFileSync(
    "supabase",
    ["projects", "api-keys", "--project-ref", projectRef, "--output", "json"],
    {
      cwd: process.cwd(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  const apiKeys = JSON.parse(apiKeysJson);
  const serviceRole = apiKeys.find((key) => key.name === "service_role");

  if (!serviceRole?.api_key) {
    throw new Error("Unable to resolve the Supabase service role key from the linked CLI project.");
  }

  return serviceRole.api_key;
}

async function findAuthUserByEmail(supabase, email) {
  let page = 1;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 100,
    });

    if (error) {
      throw error;
    }

    const users = data?.users ?? [];
    const match = users.find((user) => user.email?.toLowerCase() === email.toLowerCase());

    if (match) {
      return match;
    }

    if (users.length < 100) {
      return null;
    }

    page += 1;
  }
}

async function ensureDemoUser(supabase, existingProfilesByEmail, alumni) {
  const existingProfile = existingProfilesByEmail.get(alumni.email.toLowerCase());
  let userId = existingProfile?.id ?? null;

  if (!userId) {
    const existingAuthUser = await findAuthUserByEmail(supabase, alumni.email);
    userId = existingAuthUser?.id ?? null;
  }

  if (!userId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: alumni.email,
      password: DEMO_PASSWORD,
      email_confirm: true,
      user_metadata: {
        name: alumni.name,
      },
    });

    if (error) {
      throw error;
    }

    userId = data.user.id;
  } else {
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      email: alumni.email,
      password: DEMO_PASSWORD,
      email_confirm: true,
      user_metadata: {
        name: alumni.name,
      },
    });

    if (error) {
      throw error;
    }
  }

  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: userId,
      name: alumni.name,
      email: alumni.email,
      batch: alumni.batch,
      company: alumni.company,
      skills: alumni.skills,
      bio: alumni.bio,
      avatar_url: alumni.avatar_url,
    },
    {
      onConflict: "id",
    },
  );

  if (profileError) {
    throw profileError;
  }

  return userId;
}

async function main() {
  const env = {
    ...readEnvFile(ENV_FILE),
    ...process.env,
  };

  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is required in .env.local or the current shell.");
  }

  const projectRef =
    env.SUPABASE_PROJECT_REF || new URL(supabaseUrl).hostname.split(".")[0];
  const serviceRoleKey = resolveServiceRoleKey(projectRef);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: existingProfiles, error: existingProfilesError } = await supabase
    .from("profiles")
    .select("id,email")
    .in(
      "email",
      demoUsers.map((user) => user.email),
    );

  if (existingProfilesError) {
    throw existingProfilesError;
  }

  const existingProfilesByEmail = new Map(
    (existingProfiles ?? []).map((profile) => [profile.email.toLowerCase(), profile]),
  );

  const seededUsers = [];

  for (const alumni of demoUsers) {
    const userId = await ensureDemoUser(supabase, existingProfilesByEmail, alumni);
    seededUsers.push({
      ...alumni,
      id: userId,
    });
  }

  console.log(`Seeded ${seededUsers.length} demo alumni users.`);
  console.log(`Shared demo password: ${DEMO_PASSWORD}`);

  for (const user of seededUsers) {
    console.log(`- ${user.name} <${user.email}>`);
  }
}

main().catch((error) => {
  console.error("Failed to seed demo alumni users.");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
