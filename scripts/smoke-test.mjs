const BASE = "http://127.0.0.1:3000";
const email = `smoke${Date.now()}@example.com`;

function cookieFrom(response) {
  const all =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : [];
  const setCookie = all[0] ?? response.headers.get("set-cookie");
  return setCookie ? setCookie.split(";")[0] : null;
}

async function api(path, { method = "GET", body, cookie, form } = {}) {
  const headers = {};
  if (cookie) headers.cookie = cookie;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, cookie: cookieFrom(res) ?? cookie };
}

async function page(path, cookie) {
  const res = await fetch(BASE + path, {
    headers: cookie ? { cookie } : {},
    redirect: "manual",
  });
  return res.status;
}

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

// 1. Register a fresh user with a CV
const form = new FormData();
form.append("name", "Smoke Test Candidate");
form.append("email", email);
form.append("password", "123456");
form.append("age", "30");
form.append("passportNumber", "B9876543");
form.append("phone", "+20 100 111 2222");
form.append("city", "Giza");
form.append("nationality", "Egyptian");
form.append("currentTitle", "Site Engineer");
form.append("experienceYears", "6");
form.append("categories", JSON.stringify(["Construction & Engineering"]));
form.append("countries", JSON.stringify(["Saudi Arabia", "Qatar"]));
form.append(
  "cv",
  new File(
    [
      "Ahmed Hassan\nSite Engineer\n6 years of experience in construction\nSkills: AutoCAD, Primavera P6, project management, site engineering, safety officer",
    ],
    "cv.txt",
    { type: "text/plain" }
  )
);

const register = await api("/api/auth/register", { method: "POST", form });
check("register with CV", register.status === 200 && register.data.ok, JSON.stringify(register.data));
const userCookie = register.cookie;

// 2. Access request for a locked service
const request = await api("/api/access/request", {
  method: "POST",
  body: { service: "COURSE" },
  cookie: userCookie,
});
check("request course access", request.status === 200 && request.data.ok, request.data.message);

// 3. Locked service rejects submissions
const locked = await api("/api/company-lists", {
  method: "POST",
  body: { message: "test" },
  cookie: userCookie,
});
check("locked service rejects request", locked.status === 403, JSON.stringify(locked.data));

// 4. Admin login
const adminLogin = await api("/api/admin/login", {
  method: "POST",
  body: { username: "Mustafa.Elyan", password: "123456" },
});
check("admin login Mustafa.Elyan", adminLogin.status === 200 && adminLogin.data.ok, JSON.stringify(adminLogin.data));
const adminCookie = adminLogin.cookie;

// 5. Find the pending request and approve it via the API
const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient();
const user = await prisma.user.findUnique({ where: { email } });
const pending = await prisma.accessRequest.findFirst({
  where: { userId: user.id, status: "PENDING" },
});
check("pending request stored", !!pending, pending ? pending.service : "none");

const approve = await api("/api/admin/access", {
  method: "POST",
  body: { requestId: pending.id, action: "approve" },
  cookie: adminCookie,
});
check("admin approves access", approve.status === 200 && approve.data.ok, JSON.stringify(approve.data));

// 6. Access now granted
const granted = await prisma.serviceAccess.findUnique({
  where: { userId_service: { userId: user.id, service: "COURSE" } },
});
check("service access row created", !!granted, granted?.service ?? "missing");
const courseStatus = await page("/europe/course", userCookie);
check("course page reachable after approval", courseStatus === 200, `HTTP ${courseStatus}`);

// 7. Duplicate request is idempotent
const duplicate = await api("/api/access/request", {
  method: "POST",
  body: { service: "COURSE" },
  cookie: userCookie,
});
check("duplicate request handled", duplicate.status === 200, duplicate.data.message);

// 8. Clean up the test user (cascades requests and access)
await prisma.user.delete({ where: { id: user.id } });
check("cleanup test user", true, email);
await prisma.$disconnect();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
