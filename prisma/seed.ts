import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/password";

const prisma = new PrismaClient();

type SeedJob = {
  title: string;
  company?: string;
  country: string;
  city?: string;
  category: string;
  description: string;
  requirements?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactName?: string;
  region: "GULF" | "EUROPE";
  sourceName: string;
  sourceUrl?: string;
  daysAgo?: number;
};

const gulfJobs: SeedJob[] = [
  {
    title: "Site Engineer — Residential Towers",
    company: "Riyadh Building Systems",
    country: "Saudi Arabia",
    city: "Riyadh",
    category: "Construction & Engineering",
    description:
      "Supervise daily construction activities for a mid-rise residential project, coordinate subcontractors, and ensure work is delivered to drawing and specification. You will report to the project director and manage a team of foremen.",
    requirements:
      "Bachelor's degree in civil engineering, 5+ years on building sites in the GCC, and working knowledge of AutoCAD and Primavera P6.",
    salaryMin: 9000,
    salaryMax: 13000,
    salaryCurrency: "SAR",
    contactEmail: "careers@riyadhbuildingsystems.example",
    contactPhone: "+966 55 000 0101",
    contactName: "Recruitment Team",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 2,
  },
  {
    title: "Registered Nurse — ICU",
    company: "Dammam Medical Care",
    country: "Saudi Arabia",
    city: "Dammam",
    category: "Healthcare & Nursing",
    description:
      "Join a 14-bed intensive care unit in a private hospital. The role includes ventilator care, patient monitoring and shift-based coverage with a structured orientation programme for overseas nurses.",
    requirements:
      "Bachelor of Nursing, active licence, at least 2 years of ICU experience and eligibility for the Saudi professional licence (DataFlow).",
    salaryMin: 7000,
    salaryMax: 9500,
    salaryCurrency: "SAR",
    contactEmail: "nursing@dammammedical.example",
    contactPhone: "+966 55 000 0102",
    contactName: "Nursing Director",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 4,
  },
  {
    title: "Hotel Front Office Supervisor",
    company: "Dubai Hospitality Group",
    country: "United Arab Emirates",
    city: "Dubai",
    category: "Hospitality & Tourism",
    description:
      "Lead the front desk team of a four-star hotel near the Marina. You will handle arrivals, guest queries, upsells and team rosters, working closely with housekeeping and reservations.",
    requirements:
      "3+ years in hotel front office, fluent English, and experience with Opera PMS. Arabic is an advantage.",
    salaryMin: 5500,
    salaryMax: 7000,
    salaryCurrency: "AED",
    contactEmail: "jobs@dubaihospitalitygroup.example",
    contactPhone: "+971 50 000 0103",
    contactName: "HR Office",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 1,
  },
  {
    title: "Heavy Vehicle Driver — Construction Logistics",
    company: "Doha Facilities Services",
    country: "Qatar",
    city: "Doha",
    category: "Drivers & Logistics",
    description:
      "Drive articulated vehicles between the depot and project sites across Doha. Routes are planned daily, with a company fuel card and maintained fleet.",
    requirements:
      "Valid Qatar heavy vehicle licence (or transferable home licence), 3 years of similar driving, and basic English for site instructions.",
    salaryMin: 3800,
    salaryMax: 4500,
    salaryCurrency: "QAR",
    contactEmail: "fleet@dohafacilities.example",
    contactPhone: "+974 55 000 0104",
    contactName: "Fleet Coordinator",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 6,
  },
  {
    title: "Senior Accountant — Real Estate",
    company: "Kuwait Property Holdings",
    country: "Kuwait",
    city: "Kuwait City",
    category: "Finance & Accounting",
    description:
      "Own the month-end close for a property portfolio, prepare management accounts, and support audit and VAT filings. You will work with a lean finance team reporting to the CFO.",
    requirements:
      "5+ years of accounting experience, strong Excel, and familiarity with IFRS and Kuwait VAT.",
    salaryMin: 950,
    salaryMax: 1250,
    salaryCurrency: "KWD",
    contactEmail: "finance@kuwaitproperty.example",
    contactPhone: "+965 55 000 0105",
    contactName: "Finance Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 3,
  },
  {
    title: "HVAC Technician — Facilities Maintenance",
    company: "Muscat Building Services",
    country: "Oman",
    city: "Muscat",
    category: "Skilled Trades",
    description:
      "Carry out preventive maintenance and breakdown repairs on chilled water systems, split units and package units across a portfolio of commercial buildings.",
    requirements:
      "Diploma in HVAC or refrigeration, 3 years of field experience, and the ability to read system schematics.",
    salaryMin: 420,
    salaryMax: 550,
    salaryCurrency: "OMR",
    contactEmail: "tech@muscatbuildingservices.example",
    contactPhone: "+968 55 000 0106",
    contactName: "Maintenance Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 5,
  },
  {
    title: "Civil Engineer — Infrastructure Roads",
    company: "Manama Infrastructure Partners",
    country: "Bahrain",
    city: "Manama",
    category: "Construction & Engineering",
    description:
      "Design review, site supervision and quantity tracking for road and drainage works. You will coordinate with the client's representative and prepare weekly progress reports.",
    requirements:
      "Degree in civil engineering, 4+ years in roads or infrastructure, and working knowledge of Civil 3D.",
    salaryMin: 800,
    salaryMax: 1100,
    salaryCurrency: "BHD",
    contactEmail: "engineering@manamainfrastructure.example",
    contactPhone: "+973 55 000 0107",
    contactName: "Engineering Office",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 7,
  },
  {
    title: "Retail Store Manager — Fashion",
    company: "Dubai Retail Collective",
    country: "United Arab Emirates",
    city: "Dubai",
    category: "Sales & Retail",
    description:
      "Manage a mall-based fashion store, drive sales targets, coach a team of eight, and control stock and visual merchandising standards.",
    requirements:
      "4+ years in fashion retail, at least 1 year as a store manager, and strong spoken English.",
    salaryMin: 7000,
    salaryMax: 9000,
    salaryCurrency: "AED",
    contactEmail: "recruitment@dubairetailcollective.example",
    contactPhone: "+971 50 000 0108",
    contactName: "Talent Team",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 2,
  },
  {
    title: "Executive Chef — Fine Dining",
    company: "Doha Hospitality Group",
    country: "Qatar",
    city: "Doha",
    category: "Hospitality & Tourism",
    description:
      "Lead kitchen operations for a 120-seat fine dining restaurant. Responsibilities include menu development, cost control, hygiene compliance and leading a brigade of 18.",
    requirements:
      "10+ years in kitchens, 3+ years as head chef, and experience in Mediterranean or Levantine cuisine.",
    salaryMin: 12000,
    salaryMax: 16000,
    salaryCurrency: "QAR",
    contactEmail: "kitchen@dohahospitality.example",
    contactPhone: "+974 55 000 0109",
    contactName: "General Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 3,
  },
  {
    title: "Electrical Site Engineer — Data Centre",
    company: "Riyadh Power Systems",
    country: "Saudi Arabia",
    city: "Riyadh",
    category: "Construction & Engineering",
    description:
      "Supervise installation of MV/LV distribution, busways and backup generators for a data centre build. You will review shop drawings and coordinate with consultants.",
    requirements:
      "Electrical engineering degree, 5+ years on power projects in the GCC, and familiarity with local regulations.",
    salaryMin: 11000,
    salaryMax: 15000,
    salaryCurrency: "SAR",
    contactEmail: "projects@riyadhpowersystems.example",
    contactPhone: "+966 55 000 0110",
    contactName: "Projects Coordinator",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 8,
  },
  {
    title: "Pharmacist — Community Chain",
    company: "Kuwait Health Stores",
    country: "Kuwait",
    city: "Salmiya",
    category: "Healthcare & Nursing",
    description:
      "Dispense prescriptions, counsel patients, and manage stock for a busy community pharmacy. Support the branch manager with licensing renewals and audits.",
    requirements:
      "Bachelor of Pharmacy, 2+ years of community pharmacy, and eligibility for Kuwait licensing.",
    salaryMin: 900,
    salaryMax: 1150,
    salaryCurrency: "KWD",
    contactEmail: "pharmacy@kuwaithealthstores.example",
    contactPhone: "+965 55 000 0111",
    contactName: "Branch Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 4,
  },
  {
    title: "Logistics Coordinator — Freight Forwarding",
    company: "Jebel Ali Freight",
    country: "United Arab Emirates",
    city: "Dubai",
    category: "Drivers & Logistics",
    description:
      "Coordinate sea and air shipments, prepare documentation, and update customers on shipment status. You will work with customs brokers and overseas agents.",
    requirements:
      "2+ years in freight forwarding, good English, and experience with documentation systems.",
    salaryMin: 6000,
    salaryMax: 7500,
    salaryCurrency: "AED",
    contactEmail: "ops@jebelalifreight.example",
    contactPhone: "+971 50 000 0112",
    contactName: "Operations Head",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 5,
  },
  {
    title: "English Teacher — Primary Stage",
    company: "Muscat International Schools",
    country: "Oman",
    city: "Muscat",
    category: "Education & Teaching",
    description:
      "Teach English to primary classes, prepare differentiated lessons, and contribute to extracurricular activities. The school follows an international curriculum.",
    requirements:
      "Bachelor's degree in English or education, teaching qualification, and 2 years of classroom experience.",
    salaryMin: 900,
    salaryMax: 1200,
    salaryCurrency: "OMR",
    contactEmail: "hr@muscatinternationalschools.example",
    contactPhone: "+968 55 000 0113",
    contactName: "Head of Primary",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 6,
  },
  {
    title: "Welder — 6G Certified",
    company: "Dammam Fabrication Yard",
    country: "Saudi Arabia",
    city: "Dammam",
    category: "Skilled Trades",
    description:
      "Perform structural and pipe welding on offshore and onshore modules. The yard provides accommodation, transportation and overtime.",
    requirements:
      "6G certification, 3+ years of workshop experience, and the ability to read welding drawings.",
    salaryMin: 3200,
    salaryMax: 4200,
    salaryCurrency: "SAR",
    contactEmail: "yard@dammamfabrication.example",
    contactPhone: "+966 55 000 0114",
    contactName: "Yard Supervisor",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 9,
  },
  {
    title: "Sales Executive — Building Materials",
    company: "Manama Trade Supplies",
    country: "Bahrain",
    city: "Manama",
    category: "Sales & Retail",
    description:
      "Grow the contractor and project accounts for a building materials distributor. You will prepare quotes, visit sites and negotiate payment terms.",
    requirements:
      "2+ years in B2B sales, a driving licence, and good relationships in the construction sector.",
    salaryMin: 500,
    salaryMax: 800,
    salaryCurrency: "BHD",
    contactEmail: "sales@manamatradesupplies.example",
    contactPhone: "+973 55 000 0115",
    contactName: "Sales Director",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 10,
  },
  {
    title: "HR Officer — Recruitment & Onboarding",
    company: "Doha Business Group",
    country: "Qatar",
    city: "Doha",
    category: "Administration & HR",
    description:
      "Manage the end-to-end hiring cycle for a 400-person group, from sourcing to onboarding. You will also maintain personnel records and support visa processes.",
    requirements:
      "3+ years in HR, knowledge of Qatar labour law, and excellent English.",
    salaryMin: 7000,
    salaryMax: 9000,
    salaryCurrency: "QAR",
    contactEmail: "people@dohabusinessgroup.example",
    contactPhone: "+974 55 000 0116",
    contactName: "HR Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 11,
  },
  {
    title: "Software Developer — .NET",
    company: "Dubai Digital Works",
    country: "United Arab Emirates",
    city: "Dubai",
    category: "IT & Software",
    description:
      "Build and maintain enterprise applications for government and logistics clients. The stack includes .NET 8, Azure SQL and Angular front ends.",
    requirements:
      "4+ years with C#/.NET, strong SQL, and experience deploying to Azure.",
    salaryMin: 14000,
    salaryMax: 19000,
    salaryCurrency: "AED",
    contactEmail: "engineering@dubaidigitalworks.example",
    contactPhone: "+971 50 000 0117",
    contactName: "Engineering Lead",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 2,
  },
  {
    title: "Physiotherapist — Sports Clinic",
    company: "Kuwait Rehabilitation Centre",
    country: "Kuwait",
    city: "Kuwait City",
    category: "Healthcare & Nursing",
    description:
      "Assess and treat musculoskeletal and sports injuries in an outpatient clinic. You will design rehabilitation programmes and work with referring physicians.",
    requirements:
      "Master's or Bachelor's in physiotherapy, 3 years of clinical experience, and eligibility for Kuwait licensing.",
    salaryMin: 950,
    salaryMax: 1200,
    salaryCurrency: "KWD",
    contactEmail: "clinic@kuwaitrehab.example",
    contactPhone: "+965 55 000 0118",
    contactName: "Clinic Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 12,
  },
  {
    title: "Crane Operator — Tower Crane",
    company: "Riyadh Crane Services",
    country: "Saudi Arabia",
    city: "Riyadh",
    category: "Drivers & Logistics",
    description:
      "Operate tower cranes on high-rise projects, conduct daily inspections, and coordinate lifting plans with the site engineer.",
    requirements:
      "Recognised tower crane certification, 3+ years on construction sites, and basic English.",
    salaryMin: 4200,
    salaryMax: 5200,
    salaryCurrency: "SAR",
    contactEmail: "lifting@riyadhcraneservices.example",
    contactPhone: "+966 55 000 0119",
    contactName: "Plant Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 7,
  },
  {
    title: "Pastry Chef — Boutique Hotel",
    company: "Muscat Boutique Hotels",
    country: "Oman",
    city: "Muscat",
    category: "Hospitality & Tourism",
    description:
      "Produce viennoiserie, desserts and a daily afternoon tea selection for a 60-key boutique hotel. You will manage a small pastry team and control costs.",
    requirements:
      "3+ years as a pastry chef, experience with French technique, and food safety certification.",
    salaryMin: 650,
    salaryMax: 850,
    salaryCurrency: "OMR",
    contactEmail: "kitchen@muscatboutiquehotels.example",
    contactPhone: "+968 55 000 0120",
    contactName: "Executive Chef",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 3,
  },
  {
    title: "Quantity Surveyor — Commercial Fit-Out",
    company: "Doha Fit-Out",
    country: "Qatar",
    city: "Doha",
    category: "Construction & Engineering",
    description:
      "Prepare bills of quantities, review subcontractor claims, and track variations on retail and office fit-out projects.",
    requirements:
      "Degree in quantity surveying, 4+ years in fit-out, and strong Excel and CostX skills.",
    salaryMin: 9000,
    salaryMax: 12000,
    salaryCurrency: "QAR",
    contactEmail: "commercial@dohafitout.example",
    contactPhone: "+974 55 000 0121",
    contactName: "Commercial Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 5,
  },
  {
    title: "Customer Service Agent — Arabic & English",
    company: "Dubai Contact Centre",
    country: "United Arab Emirates",
    city: "Dubai",
    category: "Customer Service",
    description:
      "Handle inbound customer contacts for a telecom client in Arabic and English, resolve billing queries, and document every interaction.",
    requirements:
      "Fluent Arabic and English, 1 year in a call centre, and comfort with CRM systems.",
    salaryMin: 4500,
    salaryMax: 5500,
    salaryCurrency: "AED",
    contactEmail: "contact@dubaicontactcentre.example",
    contactPhone: "+971 50 000 0122",
    contactName: "Team Leader",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 6,
  },
  {
    title: "Safety Officer — Oil & Gas Facilities",
    company: "Dammam Industrial Services",
    country: "Saudi Arabia",
    city: "Dammam",
    category: "Construction & Engineering",
    description:
      "Implement HSE plans, conduct toolbox talks, and audit contractor compliance on live industrial sites. NEBOSH certification is essential.",
    requirements:
      "NEBOSH IGC, 3+ years in oil and gas or heavy industry, and Arabic communication skills.",
    salaryMin: 7500,
    salaryMax: 9500,
    salaryCurrency: "SAR",
    contactEmail: "hse@dammamindustrial.example",
    contactPhone: "+966 55 000 0123",
    contactName: "HSE Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 8,
  },
  {
    title: "Real Estate Consultant — Off-Plan",
    company: "Manama Property Advisors",
    country: "Bahrain",
    city: "Manama",
    category: "Sales & Retail",
    description:
      "Sell off-plan residential projects to local and international buyers. You will manage your own pipeline, conduct viewings and close deals.",
    requirements:
      "2+ years in real estate sales, strong English, and a Bahraini driving licence.",
    salaryMin: 400,
    salaryMax: 600,
    salaryCurrency: "BHD",
    contactEmail: "careers@manamapropertyadvisors.example",
    contactPhone: "+973 55 000 0124",
    contactName: "Sales Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 9,
  },
  {
    title: "Data Analyst — Retail Operations",
    company: "Kuwait Retail Analytics",
    country: "Kuwait",
    city: "Kuwait City",
    category: "IT & Software",
    description:
      "Turn sales and stock data into weekly insights for category managers. You will build Power BI dashboards and automate recurring reports.",
    requirements:
      "2+ years in analytics, strong SQL and Power BI, and a good head for retail math.",
    salaryMin: 850,
    salaryMax: 1100,
    salaryCurrency: "KWD",
    contactEmail: "data@kuwaitretailanalytics.example",
    contactPhone: "+965 55 000 0125",
    contactName: "Analytics Manager",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 4,
  },
  {
    title: "Forklift Operator — Cold Store",
    company: "Doha Cold Chain",
    country: "Qatar",
    city: "Doha",
    category: "Drivers & Logistics",
    description:
      "Move palletised goods in a temperature-controlled warehouse, check stock accuracy, and support loading schedules.",
    requirements:
      "Valid forklift licence, 2 years in warehousing, and the ability to work rotating shifts.",
    salaryMin: 3000,
    salaryMax: 3600,
    salaryCurrency: "QAR",
    contactEmail: "warehouse@dohacoldchain.example",
    contactPhone: "+974 55 000 0126",
    contactName: "Warehouse Supervisor",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 10,
  },
  {
    title: "Dental Assistant — Private Clinic",
    company: "Muscat Dental Studio",
    country: "Oman",
    city: "Muscat",
    category: "Healthcare & Nursing",
    description:
      "Support the dentist during procedures, sterilise instruments, manage appointments and explain aftercare to patients.",
    requirements:
      "Dental assistant diploma, 1 year of clinic experience, and good English.",
    salaryMin: 400,
    salaryMax: 500,
    salaryCurrency: "OMR",
    contactEmail: "clinic@muscatdentalstudio.example",
    contactPhone: "+968 55 000 0127",
    contactName: "Clinic Administrator",
    region: "GULF",
    sourceName: "Sample listing",
    daysAgo: 12,
  },
];

const europeJobs: SeedJob[] = [
  {
    title: "Registered Nurse — Geriatric Care",
    country: "Germany",
    city: "Berlin",
    category: "Healthcare & Nursing",
    description:
      "A Berlin care provider is hiring EU and non-EU nurses for inpatient geriatric care. The employer supports recognition of qualifications and offers language training toward B1/B2.",
    requirements:
      "Nursing degree, B1 German (or willingness to reach it), and eligibility for professional recognition.",
    salaryMin: 3200,
    salaryMax: 3900,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 2,
  },
  {
    title: "Software Engineer — Java / Spring",
    country: "Netherlands",
    city: "Amsterdam",
    category: "IT & Software",
    description:
      "Dutch product company building logistics software needs a backend engineer for Java services and cloud deployment. Relocation support and a hybrid working model are offered.",
    requirements:
      "5+ years of Java/Spring, experience with Kubernetes, and strong English.",
    salaryMin: 4500,
    salaryMax: 6000,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 3,
  },
  {
    title: "Warehouse Operative — fulfilment centre",
    country: "Poland",
    city: "Wrocław",
    category: "Drivers & Logistics",
    description:
      "Large fulfilment operation close to Wrocław recruiting warehouse operatives for picking, packing and inbound processing. Temporary accommodation support is available.",
    requirements:
      "Basic English, physical fitness, and willingness to work shifts.",
    salaryMin: 4300,
    salaryMax: 5200,
    salaryCurrency: "PLN",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 4,
  },
  {
    title: "Hotel Receptionist — Spa Hotel",
    country: "Portugal",
    city: "Lisbon",
    category: "Hospitality & Tourism",
    description:
      "Boutique spa hotel in Lisbon seeking a receptionist for check-ins, concierge support and guest relations. Seasonal contract with the possibility of extension.",
    requirements:
      "Fluent English, 1 year in hospitality, and good customer-facing manner.",
    salaryMin: 950,
    salaryMax: 1150,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 5,
  },
  {
    title: "Construction Site Manager — Residential",
    country: "Sweden",
    city: "Stockholm",
    category: "Construction & Engineering",
    description:
      "Swedish contractor needs a site manager for timber-frame residential projects. You will coordinate subcontractors, safety and quality on site.",
    requirements:
      "5+ years of site management, English fluency, and Swedish at a basic level or willingness to learn.",
    salaryMin: 35000,
    salaryMax: 42000,
    salaryCurrency: "SEK",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 6,
  },
  {
    title: "Heavy Truck Driver — International Routes",
    country: "Romania",
    city: "Cluj-Napoca",
    category: "Drivers & Logistics",
    description:
      "Transport operator running international routes across Europe is expanding its fleet. Drivers receive a modern truck, regular home time and per-diem allowances.",
    requirements:
      "CE driving licence, driver CPC qualification, and 2 years of international experience.",
    salaryMin: 1200,
    salaryMax: 1600,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 7,
  },
  {
    title: "Electrical Engineer — Building Services",
    country: "Ireland",
    city: "Dublin",
    category: "Construction & Engineering",
    description:
      "Consultancy in Dublin requires an electrical engineer for commercial and data centre projects. You will produce designs, specifications and site inspections.",
    requirements:
      "Level 8 engineering qualification, 3+ years in building services, and strong English.",
    salaryMin: 42000,
    salaryMax: 55000,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 8,
  },
  {
    title: "Production Operator — Food Manufacturing",
    country: "Czechia",
    city: "Brno",
    category: "Skilled Trades",
    description:
      "Food production plant near Brno hiring operators for mixing, packaging and quality checks. Training is provided and shifts are rotational.",
    requirements:
      "Basic English or Czech, previous factory experience preferred, and attention to hygiene standards.",
    salaryMin: 32000,
    salaryMax: 38000,
    salaryCurrency: "CZK",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 9,
  },
  {
    title: "Sales Representative — Industrial Equipment",
    country: "Spain",
    city: "Valencia",
    category: "Sales & Retail",
    description:
      "Industrial equipment distributor is building its Valencia sales team. You will manage a regional portfolio, prepare proposals and visit manufacturing clients.",
    requirements:
      "3+ years in B2B sales, Spanish and English, and a full driving licence.",
    salaryMin: 24000,
    salaryMax: 32000,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 10,
  },
  {
    title: "Care Assistant — Home Care",
    country: "Italy",
    city: "Milan",
    category: "Healthcare & Nursing",
    description:
      "Home care provider in Milan recruiting assistants for elderly clients. The role includes personal care, companionship and light housekeeping, with training provided.",
    requirements:
      "Care experience preferred, basic Italian or willingness to learn, and a clean criminal record.",
    salaryMin: 1200,
    salaryMax: 1500,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 4,
  },
  {
    title: "Accountant — Shared Services Centre",
    country: "Hungary",
    city: "Budapest",
    category: "Finance & Accounting",
    description:
      "Shared services centre in Budapest is hiring accountants for AP/AR and reconciliation. English is the working language; Hungarian is not required.",
    requirements:
      "2+ years in accounting, Excel fluency, and English at C1 level.",
    salaryMin: 650000,
    salaryMax: 850000,
    salaryCurrency: "HUF",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 5,
  },
  {
    title: "Chef de Partie — Mediterranean Restaurant",
    country: "Greece",
    city: "Athens",
    category: "Hospitality & Tourism",
    description:
      "Athens restaurant group needs a chef de partie for its Mediterranean concept. Seasonal contract with shared accommodation and staff meals.",
    requirements:
      "2+ years in a professional kitchen, English communication, and food safety awareness.",
    salaryMin: 1100,
    salaryMax: 1400,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 6,
  },
  {
    title: "Machine Operator — Plastics",
    country: "Austria",
    city: "Linz",
    category: "Skilled Trades",
    description:
      "Plastics manufacturer in Linz is recruiting machine operators for injection moulding lines. You will set up machines, monitor quality and document production.",
    requirements:
      "Technical background, 2 years of machine operation, and basic German.",
    salaryMin: 2400,
    salaryMax: 2900,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 7,
  },
  {
    title: "UX Designer — Fintech",
    country: "France",
    city: "Paris",
    category: "IT & Software",
    description:
      "Paris fintech is looking for a product designer to own end-to-end journeys for retail banking customers. You will work in a cross-functional squad.",
    requirements:
      "4+ years in product design, a strong portfolio, and English fluency.",
    salaryMin: 42000,
    salaryMax: 55000,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 8,
  },
  {
    title: "Electrician — Solar Installations",
    country: "Croatia",
    city: "Zagreb",
    category: "Skilled Trades",
    description:
      "Renewable energy contractor installing rooftop solar systems across Croatia. You will work in small teams and follow strict safety procedures.",
    requirements:
      "Recognised electrical qualification, 2 years of field work, and English at a conversational level.",
    salaryMin: 1300,
    salaryMax: 1700,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 9,
  },
  {
    title: "Cleaner — Hotel Housekeeping",
    country: "Belgium",
    city: "Brussels",
    category: "Hospitality & Tourism",
    description:
      "Hotel near Brussels Midi is expanding its housekeeping team. The role covers guest rooms and public areas, with uniform and meals provided.",
    requirements:
      "Previous cleaning experience preferred, basic English or French, and availability for weekend shifts.",
    salaryMin: 1900,
    salaryMax: 2100,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 10,
  },
  {
    title: "Mechanical Engineer — HVAC Systems",
    country: "Denmark",
    city: "Copenhagen",
    category: "Construction & Engineering",
    description:
      "Danish engineering consultancy needs a mechanical engineer for HVAC design in hospitals and laboratories. You will work closely with BIM modellers.",
    requirements:
      "Mechanical engineering degree, 4+ years in HVAC design, and English fluency.",
    salaryMin: 42000,
    salaryMax: 52000,
    salaryCurrency: "DKK",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 11,
  },
  {
    title: "Logistics Coordinator — e-commerce",
    country: "Norway",
    city: "Oslo",
    category: "Drivers & Logistics",
    description:
      "Oslo-based e-commerce company is hiring a coordinator to manage inbound freight and carrier performance. You will work in a small, international team.",
    requirements:
      "2+ years in logistics, English fluency, and strong spreadsheet skills.",
    salaryMin: 48000,
    salaryMax: 56000,
    salaryCurrency: "NOK",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 12,
  },
  {
    title: "Teacher of English — Secondary School",
    country: "Switzerland",
    city: "Geneva",
    category: "Education & Teaching",
    description:
      "International school in Geneva requires a secondary English teacher for the next academic year. The package includes training and a relocation allowance.",
    requirements:
      "Teaching qualification, 2+ years of secondary experience, and native-level English.",
    salaryMin: 6500,
    salaryMax: 8500,
    salaryCurrency: "CHF",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 3,
  },
  {
    title: "Welder — Stainless Steel",
    country: "Finland",
    city: "Tampere",
    category: "Skilled Trades",
    description:
      "Metal components manufacturer needs TIG welders for stainless steel assemblies. The employer offers housing support and internal training.",
    requirements:
      "TIG experience, ability to read drawings, and English at a basic level.",
    salaryMin: 2600,
    salaryMax: 3200,
    salaryCurrency: "EUR",
    region: "EUROPE",
    sourceName: "Sample listing",
    daysAgo: 13,
  },
];

async function main() {
  console.log("Seeding database...");

  const adminPassword = await hashPassword("123456");

  await prisma.user.upsert({
    where: { username: "Hassan.Mamdouh" },
    update: {},
    create: {
      name: "Hassan Mamdouh",
      username: "Hassan.Mamdouh",
      email: "hassan.mamdouh@masar.internal",
      passwordHash: adminPassword,
      role: "ADMIN",
      age: 35,
      nationality: "Egyptian",
    },
  });

  await prisma.user.upsert({
    where: { username: "Mustafa.Elyan" },
    update: {},
    create: {
      name: "Mustafa Elyan",
      username: "Mustafa.Elyan",
      email: "mustafa.elyan@masar.internal",
      passwordHash: adminPassword,
      role: "ADMIN",
      age: 35,
      nationality: "Egyptian",
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@masar.careers" },
    update: {},
    create: {
      name: "Demo Candidate",
      email: "demo@masar.careers",
      passwordHash: await hashPassword("123456"),
      role: "USER",
      age: 29,
      passportNumber: "A12345678",
      nationality: "Egyptian",
      city: "Cairo",
      currentTitle: "Site Engineer",
      experienceYears: 6,
      skills: JSON.stringify([
        "civil engineering",
        "site engineer",
        "autocad",
        "project management",
        "primavera p6",
        "ms project",
        "safety officer",
        "excel",
      ]),
      preferredCategories: JSON.stringify([
        "Construction & Engineering",
        "IT & Software",
      ]),
      preferredCountries: JSON.stringify([
        "Saudi Arabia",
        "United Arab Emirates",
        "Qatar",
        "Germany",
      ]),
    },
  });

  for (const service of [
    "EUROPE_JOBS",
    "CONSULTATION",
    "COMPANY_LISTS",
    "COURSE",
  ] as const) {
    await prisma.serviceAccess.upsert({
      where: {
        userId_service: { userId: demoUser.id, service },
      },
      update: {},
      create: {
        userId: demoUser.id,
        service,
        grantedBy: "Seed",
      },
    });
  }

  const existingJobs = await prisma.job.count();
  if (existingJobs === 0) {
    for (const job of [...gulfJobs, ...europeJobs]) {
      const { daysAgo, ...data } = job;
      await prisma.job.create({
        data: {
          ...data,
          contactEmail: data.contactEmail ?? null,
          contactPhone: data.contactPhone ?? null,
          contactName: data.contactName ?? null,
          sourceUrl: data.sourceUrl ?? null,
          postedAt: new Date(Date.now() - (daysAgo ?? 1) * 86400000),
          isSample: true,
        },
      });
    }
    console.log(`Created ${gulfJobs.length + europeJobs.length} sample jobs`);
  }

  const materialCount = await prisma.courseMaterial.count();
  if (materialCount === 0) {
    const lessons = [
      {
        title: "Welcome: how the Europe route really works",
        type: "ARTICLE" as const,
        sortOrder: 1,
        description:
          "A realistic map of the European job market for Egyptian professionals, and the three routes that actually work.",
        body: `Most people start with job boards and give up after a month. The candidates who succeed usually work one of three routes:\n\n1. Shortage occupations. Germany, the Netherlands and the Nordic countries publish lists of occupations with too few local workers. Nursing, electrical work, truck driving and hospitality appear again and again. A CV aimed at a shortage occupation gets a different level of attention.\n\n2. Employer-sponsored work permits. In many countries the employer, not you, files the permit. That means your first job is to find employers who have done this before. A job post that mentions "relocation" or "visa sponsorship" is a signal that the process exists inside the company.\n\n3. Intra-company transfer or study-to-work. If you already work for a multinational, a transfer to a European office is often the cleanest route. If you are early in your career, a master's degree with a post-study work visa can be the bridge.\n\nThe rest of this course breaks these routes into concrete steps: documents, recognition of qualifications, language targets, and how to read a job ad for sponsorship signals.`,
      },
      {
        title: "Documents: what to prepare before you apply",
        type: "ARTICLE" as const,
        sortOrder: 2,
        description:
          "Passport, qualifications, experience letters and translations — the folder that makes or breaks an application.",
        body: `Employers and authorities ask for the same core set of documents. Prepare them once and keep them current.\n\n- Passport: valid for at least 12 months beyond your planned start date. Check the blank pages.\n- Degree and transcripts: the original plus a certified translation. Some countries require an apostille or a recognition statement.\n- Experience letters: on company letterhead, with job title, dates and a contact person who can confirm the employment.\n- Language certificate: German B1/B2 for most healthcare and technical roles, English B2/C1 for international companies.\n- Recognition of qualifications: for regulated professions (nursing, medicine, teaching, skilled trades) the national recognition body must confirm your qualification before you can be licensed.\n\nScan everything into a single PDF folder, name files clearly (Surname_Document_Year.pdf) and keep a copy offline. When a recruiter asks, you should be able to send the folder the same day.`,
      },
      {
        title: "Reading a job ad: sponsorship, salary and red flags",
        type: "ARTICLE" as const,
        sortOrder: 3,
        description:
          "How to tell a genuine relocation offer from a listing that will never sponsor a permit.",
        body: `A job ad tells you more than the tasks. Read the contract terms, the location and the language requirements together.\n\nSignals that an employer can sponsor: the words "relocation support", "visa sponsorship", "international applicants welcome", or a named relocation partner. A salary range that matches the local market for the occupation. A named recruiter and a company domain in the email address.\n\nRed flags: a request for payment for a visa or "processing fee". A job offer sent before any interview. A generic email domain for a company that claims to be large. A contract that names a different employer from the one interviewing you.\n\nWhen you are unsure, use the consultation service: send us the offer and we verify the employer, the contract and the permit route before you commit.`,
      },
    ];

    for (const lesson of lessons) {
      await prisma.courseMaterial.create({ data: lesson });
    }
    console.log("Created sample course lessons");
  }

  console.log("Seed complete.");
  console.log("Admins: Hassan.Mamdouh / 123456 and Mustafa.Elyan / 123456");
  console.log("Demo user: demo@masar.careers / 123456");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
