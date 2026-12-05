const BASE = "http://127.0.0.1:3000";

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

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const demoLogin = await api("/api/auth/login", {
  method: "POST",
  body: { identifier: "demo@masar.careers", password: "123456" },
});
check("demo login", demoLogin.status === 200 && demoLogin.data.ok, JSON.stringify(demoLogin.data));
const demoCookie = demoLogin.cookie;

// Consultation submission
const consultation = await api("/api/consultation", {
  method: "POST",
  cookie: demoCookie,
  body: {
    companyName: "Berlin Care GmbH",
    offerTitle: "Registered Nurse",
    country: "Germany",
    salary: "€2,900 per month",
    questions:
      "Is this employer licensed to sponsor? The contract mentions a deduction for accommodation — is that normal?",
  },
});
check("submit consultation", consultation.status === 200, consultation.data.message);

// Company list request
const listRequest = await api("/api/company-lists", {
  method: "POST",
  cookie: demoCookie,
  body: { message: "Nursing roles in Germany and the Netherlands." },
});
check("submit company list request", listRequest.status === 200, listRequest.data.message);

// Admin login
const adminLogin = await api("/api/admin/login", {
  method: "POST",
  body: { username: "Hassan.Mamdouh", password: "123456" },
});
check("admin login Hassan.Mamdouh", adminLogin.status === 200 && adminLogin.data.ok);
const adminCookie = adminLogin.cookie;

const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient();

const consultationRow = await prisma.consultationRequest.findFirst({
  where: { companyName: "Berlin Care GmbH" },
  orderBy: { createdAt: "desc" },
});
check("consultation stored", !!consultationRow, consultationRow?.status ?? "missing");

const reply = await api("/api/admin/consultation", {
  method: "POST",
  cookie: adminCookie,
  body: {
    id: consultationRow.id,
    reply:
      "Verified: the employer is licensed to sponsor. The accommodation deduction is within the local limit but should be itemised in the contract.",
  },
});
check("admin replies to consultation", reply.status === 200, JSON.stringify(reply.data));
const replied = await prisma.consultationRequest.findUnique({ where: { id: consultationRow.id } });
check("consultation marked answered", replied.status === "ANSWERED", replied.status);

// Admin attaches a company list file
const listRow = await prisma.companyListRequest.findFirst({
  where: { message: "Nursing roles in Germany and the Netherlands." },
  orderBy: { createdAt: "desc" },
});
check("company list request stored", !!listRow, listRow?.status ?? "missing");

const csv = "company,country,sector\nExample Care Berlin,Germany,Healthcare\n";
const listForm = new FormData();
listForm.append("id", listRow.id);
listForm.append("action", "approve");
listForm.append("note", "Current list as of this week.");
listForm.append(
  "file",
  new File([csv], "hiring-list.csv", { type: "text/csv" })
);

const approveList = await api("/api/admin/company-list", {
  method: "POST",
  cookie: adminCookie,
  form: listForm,
});
check("admin approves list with file", approveList.status === 200, JSON.stringify(approveList.data));

const approvedList = await prisma.companyListRequest.findUnique({ where: { id: listRow.id } });
check("list file attached", !!approvedList?.fileUrl, approvedList?.fileUrl ?? "missing");

if (approvedList?.fileUrl) {
  const ownerFile = await fetch(BASE + approvedList.fileUrl, { headers: { cookie: demoCookie } });
  check("owner can download list", ownerFile.status === 200, `HTTP ${ownerFile.status}`);
  const anonFile = await fetch(BASE + approvedList.fileUrl);
  check("anonymous cannot download list", anonFile.status === 401, `HTTP ${anonFile.status}`);
}

// Material upload (video placeholder file)
const materialForm = new FormData();
materialForm.append("type", "VIDEO");
materialForm.append("title", "Smoke test video");
materialForm.append("description", "Temporary material for smoke testing");
materialForm.append("sortOrder", "99");
materialForm.append("durationMinutes", "1");
materialForm.append("file", new File([Buffer.from("not-a-real-video")], "smoke.mp4", { type: "video/mp4" }));

const material = await api("/api/admin/materials", {
  method: "POST",
  cookie: adminCookie,
  form: materialForm,
});
check("upload course material", material.status === 200, JSON.stringify(material.data));

if (material.data?.id) {
  const row = await prisma.courseMaterial.findUnique({ where: { id: material.data.id } });
  const file = await fetch(BASE + row.fileUrl, { headers: { cookie: demoCookie } });
  check("course file served to granted user", file.status === 200, `HTTP ${file.status}`);
  const del = await api(`/api/admin/materials?id=${row.id}`, { method: "DELETE", cookie: adminCookie });
  check("delete course material", del.status === 200, JSON.stringify(del.data));
}

// Profile update
const profile = await api("/api/profile", {
  method: "PATCH",
  cookie: demoCookie,
  body: {
    currentTitle: "Senior Site Engineer",
    phone: "+20 100 111 2222",
    city: "Cairo",
    experienceYears: 7,
    categories: ["Construction & Engineering", "IT & Software"],
    countries: ["Saudi Arabia", "Germany", "Qatar"],
  },
});
check("update profile preferences", profile.status === 200, JSON.stringify(profile.data));

// Cleanup test rows
await prisma.consultationRequest.deleteMany({ where: { companyName: "Berlin Care GmbH" } });
await prisma.companyListRequest.deleteMany({
  where: { message: "Nursing roles in Germany and the Netherlands." },
});
check("cleanup test rows", true);
await prisma.$disconnect();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
