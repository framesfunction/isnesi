// Live RLS probe against the hosted Supabase project.
//
// Run with: npm run test:rls
//
// Creates one temporary auth user, checks anonymous/authenticated access through
// PostgREST, then deletes the user. It never deletes or mutates existing rows.
// The service-role grant check is informational: until
// 202611120002_service_role_grants.sql is applied, service_role correctly gets
// HTTP 401 from PostgREST (fail-closed) while still working for the Auth admin API.
import { readFileSync } from "node:fs";

const env = {};
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match) env[match[1]] = match[2];
}

const url = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anon || !service) {
  console.error("NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are required");
  process.exit(2);
}

const results = [];
let informational = 0;
const record = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

async function rest(path, { token = anon, method = "GET", body } = {}) {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: anon,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: response.status, json };
}

// 1. The service key is valid for the Auth admin API.
const listRes = await fetch(`${url}/auth/v1/admin/users?per_page=1`, {
  headers: { apikey: service, Authorization: `Bearer ${service}` },
});
record("service role can use the Auth admin API", listRes.status === 200, `HTTP ${listRes.status}`);

// 2. Service-role PostgREST grants are informational until the migration lands.
const serviceRest = await rest("pages?select=id&limit=1", { token: service });
if (serviceRest.status === 200) {
  record("service role can read pages through PostgREST", true, "HTTP 200");
} else {
  informational += 1;
  console.log(
    `INFO  service role PostgREST denied (HTTP ${serviceRest.status}); apply 202611120002_service_role_grants.sql`,
  );
}

// 3. Anonymous public reads.
const anonPublished = await rest("pages?select=id,slug,status&slug=eq.home");
const homeId = Array.isArray(anonPublished.json) ? anonPublished.json[0]?.id ?? null : null;
record(
  "anon reads the published home page",
  anonPublished.status === 200 && Boolean(homeId),
  `HTTP ${anonPublished.status}`,
);
const anonDraft = await rest("pages?select=id,status&status=eq.draft");
record(
  "anon cannot read draft pages",
  anonDraft.status === 200 && Array.isArray(anonDraft.json) && anonDraft.json.length === 0,
  `HTTP ${anonDraft.status}, rows=${Array.isArray(anonDraft.json) ? anonDraft.json.length : "?"}`,
);

// 4. Anonymous cannot write CMS sections or read staff profiles.
const anonInsert = await rest("page_sections", {
  method: "POST",
  body: { page_id: homeId, section_key: "rls-anon-probe", section_type: "hero", config: {} },
});
record("anon denied insert into page_sections", anonInsert.status === 401 || anonInsert.status === 403, `HTTP ${anonInsert.status}`);

const anonProfiles = await rest("profiles?select=id");
record("anon denied read of profiles", anonProfiles.status === 401 || anonProfiles.status === 403, `HTTP ${anonProfiles.status}`);

// 5. Create, exercise and remove a temporary non-staff user.
const email = `rls-probe-${Date.now()}@example.invalid`;
const password = `Probe-${Math.random().toString(36).slice(2)}-9a!`;
let userId = null;
try {
  const createRes = await fetch(`${url}/auth/v1/admin/users`, {
    method: "POST",
    headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  const created = await createRes.json();
  userId = created.id ?? null;
  record("create a temporary auth user", createRes.status === 200 && Boolean(userId), `HTTP ${createRes.status}`);

  const signIn = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: anon, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const session = await signIn.json();
  const token = session.access_token;
  record("temporary user can sign in", Boolean(token), `HTTP ${signIn.status}`);

  if (token) {
    const profile = await rest("profiles?select=id,is_active", { token });
    record(
      "authenticated user reads own profile only",
      profile.status === 200 &&
        Array.isArray(profile.json) &&
        profile.json.length === 1 &&
        profile.json[0].id === userId,
      `HTTP ${profile.status}, rows=${Array.isArray(profile.json) ? profile.json.length : "?"}`,
    );

    const insert = await rest("page_sections", {
      method: "POST",
      token,
      body: { page_id: homeId, section_key: "rls-auth-probe", section_type: "hero", config: {} },
    });
    record(
      "non-staff authenticated user denied insert into page_sections",
      insert.status === 401 || insert.status === 403,
      `HTTP ${insert.status}`,
    );

    const draft = await rest("pages?select=id,status&status=eq.draft", { token });
    record(
      "non-staff authenticated user cannot read draft pages",
      draft.status === 200 && Array.isArray(draft.json) && draft.json.length === 0,
      `HTTP ${draft.status}, rows=${Array.isArray(draft.json) ? draft.json.length : "?"}`,
    );

    const others = await rest("profiles?select=id", { token });
    record(
      "non-staff authenticated user cannot read other profiles",
      others.status === 200 && Array.isArray(others.json) && others.json.every((row) => row.id === userId),
      `HTTP ${others.status}, rows=${Array.isArray(others.json) ? others.json.length : "?"}`,
    );

    const audit = await rest("audit_events?select=id&limit=1", { token });
    record(
      "non-staff authenticated user cannot read audit_events",
      audit.status === 401 ||
        audit.status === 403 ||
        (audit.status === 200 && Array.isArray(audit.json) && audit.json.length === 0),
      `HTTP ${audit.status}`,
    );

    const selfGrant = await rest("user_roles", {
      method: "POST",
      token,
      body: { user_id: userId, role_id: "00000000-0000-0000-0000-000000000000" },
    });
    record(
      "authenticated user cannot grant themselves a role",
      selfGrant.status === 401 || selfGrant.status === 403,
      `HTTP ${selfGrant.status}`,
    );
  }
} finally {
  if (userId) {
    const deleted = await fetch(`${url}/auth/v1/admin/users/${userId}`, {
      method: "DELETE",
      headers: { apikey: service, Authorization: `Bearer ${service}` },
    });
    record("delete the temporary auth user", deleted.status === 200 || deleted.status === 204, `HTTP ${deleted.status}`);
  }
}

const failed = results.filter((result) => !result.ok);
console.log(
  `\n${results.length - failed.length}/${results.length} live RLS probes passed` +
    (informational ? `, ${informational} informational check(s)` : ""),
);
process.exit(failed.length ? 1 : 0);
