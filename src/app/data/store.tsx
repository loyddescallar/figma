import { createContext, useContext, useState, ReactNode, useCallback } from "react";

// ─── TYPES ───────────────────────────────────────────────────────────────
export type TicketStatus = "Received" | "Under Review" | "Attending" | "Completed";
export type TechStatus   = "Received" | "Under Review" | "Attending" | "Completed" | "Cancelled";
export type CustomerStatus = "Active" | "At Risk" | "Inactive";
export type CoverageLocation = "Balayan" | "Calaca" | "Lian" | "Calatagan" | "Nasugbu" | "Lemery";
export type LoadRequestStatus = "Received" | "Under Review" | "Attending" | "Completed" | "Rejected";

export interface Ticket {
  id: number;
  user_id: number;
  accountName: string;
  accountNumber: string;
  category: string;
  subject: string;
  status: TicketStatus;
  location: CoverageLocation;
  created_at: string;
  updated_at: string | null;
}

export interface TicketMessage {
  id: number;
  sender_role: "user" | "admin";
  message: string;
  created_at: string;
}

export interface TechRequest {
  id: number;
  user_id: number;
  accountNumber: string;
  contactName: string;
  contactPhone: string;
  issueDescription: string;
  location: CoverageLocation;
  barangay: string;
  status: TechStatus;
  created_at: string;
  updated_at: string | null;
  scheduledDate: string | null;
  assignedTech: string | null;
}

export interface Customer {
  id: number;
  accountName: string;
  accountNumber: string;
  ccaNumber: string;
  address: string;
  phone: string;
  role: string;
  created_at: string;
  location: CoverageLocation;
  lastLoadDate: string | null;
}

export interface Transaction {
  id: number;
  reference_no: string;
  account_number: string;
  account_name: string;
  plan_id: string;
  plan_name: string;
  amount: number;
  payment_method: string;
  processed_by: string;
  transaction_date: string;
  validity_days: number;
  expiry_date: string;
  status: "completed" | "pending" | "failed" | "cancelled";
  location: CoverageLocation;
}

export interface LoadRequest {
  id: number;
  account_number: string;
  account_name: string;
  plan_name: string;
  amount: number;
  payment_method: "GCash" | "Maya";
  reference_no: string;
  receipt_photo: string | null;
  screen_photo: string | null;
  diagnostic_result: string | null;
  status: LoadRequestStatus;
  location: CoverageLocation;
  created_at: string;
  updated_at: string | null;
}

export interface UserNotification {
  id: number;
  account_number: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  created_at: string;
  load_request_id?: number;
}

// ─── HELPERS ─────────────────────────────────────────────────────────────
const TODAY_STR = "2026-03-22";
const TODAY = new Date(TODAY_STR);

/** Prototype fixed date — all new transactions should use this date so KPIs stay in the correct month. */
export const PROTO_DATE = "2026-03-22";

/** Returns "2026-03-22 HH:MM:SS" using real current time — use for new transaction_date fields. */
export function protoNowStr(): string {
  return `${PROTO_DATE} ${new Date().toTimeString().slice(0, 8)}`;
}

export function getCustomerActivityStatus(lastLoadDate: string | null): CustomerStatus {
  if (!lastLoadDate) return "Inactive";
  const last = new Date(lastLoadDate);
  const diffDays = Math.floor((TODAY.getTime() - last.getTime()) / 86_400_000);
  if (diffDays <= 30) return "Active";
  if (diffDays <= 60) return "At Risk";
  return "Inactive";
}

function nowStr() {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

// ─── INITIAL DATA ────────────────────────────────────────────────────────

const initialCustomers: Customer[] = [
  // ── Balayan (15 — all Active from existing transactions) ──
  { id: 1,  accountName: "Loyd Descallar",       accountNumber: "88773322", ccaNumber: "88773322",  address: "Brgy. Tanggoy, Balayan, Batangas",       phone: "09175551001", role: "user", created_at: "2025-12-02", location: "Balayan",   lastLoadDate: "2026-03-22" },
  { id: 2,  accountName: "Jermar Julongbayan",    accountNumber: "10000011", ccaNumber: "CCA-1002",  address: "Brgy. Caloocan, Balayan, Batangas",      phone: "09755718056", role: "user", created_at: "2026-03-17", location: "Balayan",   lastLoadDate: "2026-03-16" },
  { id: 3,  accountName: "Maria Santos",          accountNumber: "88001103", ccaNumber: "CCA-1003",  address: "Brgy. Pook, Balayan, Batangas",           phone: "09171234567", role: "user", created_at: "2025-11-10", location: "Balayan",   lastLoadDate: "2026-03-21" },
  { id: 4,  accountName: "Jose Reyes",            accountNumber: "88001104", ccaNumber: "CCA-1004",  address: "Brgy. Sampaga, Balayan, Batangas",        phone: "09271234568", role: "user", created_at: "2025-10-15", location: "Balayan",   lastLoadDate: "2026-03-17" },
  { id: 5,  accountName: "Ana Dela Cruz",         accountNumber: "88001105", ccaNumber: "CCA-1005",  address: "Brgy. Palikpikan, Balayan, Batangas",     phone: "09371234569", role: "user", created_at: "2025-09-20", location: "Balayan",   lastLoadDate: "2026-03-08" },
  { id: 6,  accountName: "Roberto Fernandez",     accountNumber: "88001106", ccaNumber: "CCA-1006",  address: "Brgy. Canda, Balayan, Batangas",          phone: "09471234570", role: "user", created_at: "2025-08-05", location: "Balayan",   lastLoadDate: "2026-03-19" },
  { id: 7,  accountName: "Carmen Villanueva",     accountNumber: "88001107", ccaNumber: "CCA-1007",  address: "Brgy. Mabini, Balayan, Batangas",         phone: "09571234571", role: "user", created_at: "2025-07-12", location: "Balayan",   lastLoadDate: "2026-03-13" },
  { id: 8,  accountName: "Eduardo Macalindong",   accountNumber: "88001108", ccaNumber: "CCA-1008",  address: "Brgy. Bagong Tubig, Balayan, Batangas",   phone: "09671234572", role: "user", created_at: "2025-06-18", location: "Balayan",   lastLoadDate: "2026-03-14" },
  { id: 9,  accountName: "Luzviminda Garcia",     accountNumber: "88001109", ccaNumber: "CCA-1009",  address: "Brgy. Lucban, Balayan, Batangas",         phone: "09771234573", role: "user", created_at: "2025-05-23", location: "Balayan",   lastLoadDate: "2026-03-15" },
  { id: 10, accountName: "Antonio Cruz",          accountNumber: "88001110", ccaNumber: "CCA-1010",  address: "Brgy. Maligaya, Balayan, Batangas",       phone: "09871234574", role: "user", created_at: "2025-04-30", location: "Balayan",   lastLoadDate: "2026-03-09" },
  { id: 11, accountName: "Trisha Macalindong",    accountNumber: "88001111", ccaNumber: "CCA-1011",  address: "Brgy. Caloocan, Balayan, Batangas",       phone: "09660026266", role: "user", created_at: "2025-12-16", location: "Balayan",   lastLoadDate: "2026-03-20" },
  { id: 12, accountName: "Rosario Buenaventura",  accountNumber: "88001112", ccaNumber: "CCA-1012",  address: "Brgy. San Juan, Balayan, Batangas",       phone: "09181234576", role: "user", created_at: "2025-03-14", location: "Balayan",   lastLoadDate: "2026-03-18" },
  { id: 13, accountName: "Danilo Peralta",        accountNumber: "88001113", ccaNumber: "CCA-1013",  address: "Brgy. Tanggoy, Balayan, Batangas",        phone: "09291234577", role: "user", created_at: "2025-02-20", location: "Balayan",   lastLoadDate: "2026-03-10" },
  { id: 14, accountName: "Felicidad Aquino",      accountNumber: "88001114", ccaNumber: "CCA-1014",  address: "Brgy. Pook, Balayan, Batangas",           phone: "09391234578", role: "user", created_at: "2025-01-08", location: "Balayan",   lastLoadDate: "2026-03-11" },
  { id: 15, accountName: "Benjamin Robles",       accountNumber: "88001115", ccaNumber: "CCA-1015",  address: "Brgy. Palikpikan, Balayan, Batangas",     phone: "09491234579", role: "user", created_at: "2024-12-01", location: "Balayan",   lastLoadDate: "2026-03-12" },
  // ── Calaca (4) ──
  { id: 16, accountName: "Ricardo Panganiban",    accountNumber: "88002001", ccaNumber: "CCA-2001",  address: "Brgy. Dacanlao, Calaca, Batangas",        phone: "09512345601", role: "user", created_at: "2025-10-05", location: "Calaca",    lastLoadDate: "2026-03-18" },
  { id: 17, accountName: "Maricel Viernes",       accountNumber: "88002002", ccaNumber: "CCA-2002",  address: "Brgy. Cawit, Calaca, Batangas",           phone: "09512345602", role: "user", created_at: "2025-08-12", location: "Calaca",    lastLoadDate: "2026-02-05" },
  { id: 18, accountName: "Ernesto Salcedo",       accountNumber: "88002003", ccaNumber: "CCA-2003",  address: "Brgy. Balagtas, Calaca, Batangas",        phone: "09512345603", role: "user", created_at: "2025-07-20", location: "Calaca",    lastLoadDate: "2026-03-10" },
  { id: 19, accountName: "Gloria Mendez",         accountNumber: "88002004", ccaNumber: "CCA-2004",  address: "Brgy. Lumbang, Calaca, Batangas",         phone: "09512345604", role: "user", created_at: "2025-06-01", location: "Calaca",    lastLoadDate: "2025-12-20" },
  // ── Lian (3) ──
  { id: 20, accountName: "Ronaldo Castillo",      accountNumber: "88003001", ccaNumber: "CCA-3001",  address: "Brgy. Poblacion, Lian, Batangas",         phone: "09523456701", role: "user", created_at: "2025-11-18", location: "Lian",      lastLoadDate: "2026-03-15" },
  { id: 21, accountName: "Florencia Domingo",     accountNumber: "88003002", ccaNumber: "CCA-3002",  address: "Brgy. Malapad, Lian, Batangas",           phone: "09523456702", role: "user", created_at: "2025-09-04", location: "Lian",      lastLoadDate: "2026-02-12" },
  { id: 22, accountName: "Benigno Santos",        accountNumber: "88003003", ccaNumber: "CCA-3003",  address: "Brgy. Lumayao, Lian, Batangas",           phone: "09523456703", role: "user", created_at: "2025-10-30", location: "Lian",      lastLoadDate: "2026-03-08" },
  // ── Calatagan (4) ──
  { id: 23, accountName: "Patricia Villanueva",   accountNumber: "88004001", ccaNumber: "CCA-4001",  address: "Brgy. Lucsuhin, Calatagan, Batangas",     phone: "09534567801", role: "user", created_at: "2025-12-10", location: "Calatagan", lastLoadDate: "2026-03-20" },
  { id: 24, accountName: "Romulo Bernardo",       accountNumber: "88004002", ccaNumber: "CCA-4002",  address: "Brgy. Bungahan, Calatagan, Batangas",     phone: "09534567802", role: "user", created_at: "2025-07-15", location: "Calatagan", lastLoadDate: "2026-01-10" },
  { id: 25, accountName: "Natividad Reyes",       accountNumber: "88004003", ccaNumber: "CCA-4003",  address: "Brgy. Paraiso, Calatagan, Batangas",      phone: "09534567803", role: "user", created_at: "2025-08-22", location: "Calatagan", lastLoadDate: "2026-03-05" },
  { id: 26, accountName: "Isidro Magsino",        accountNumber: "88004004", ccaNumber: "CCA-4004",  address: "Brgy. Poblacion, Calatagan, Batangas",    phone: "09534567804", role: "user", created_at: "2025-11-03", location: "Calatagan", lastLoadDate: "2026-02-18" },
  // ── Nasugbu (4) ──
  { id: 27, accountName: "Concepcion Torres",     accountNumber: "88005001", ccaNumber: "CCA-5001",  address: "Brgy. Wawa, Nasugbu, Batangas",           phone: "09545678901", role: "user", created_at: "2025-10-20", location: "Nasugbu",   lastLoadDate: "2026-03-16" },
  { id: 28, accountName: "Alejandro Dela Rosa",   accountNumber: "88005002", ccaNumber: "CCA-5002",  address: "Brgy. Kaybagal Norte, Nasugbu, Batangas", phone: "09545678902", role: "user", created_at: "2025-09-11", location: "Nasugbu",   lastLoadDate: "2026-01-25" },
  { id: 29, accountName: "Remedios Cruz",         accountNumber: "88005003", ccaNumber: "CCA-5003",  address: "Brgy. Bilaran, Nasugbu, Batangas",        phone: "09545678903", role: "user", created_at: "2025-11-28", location: "Nasugbu",   lastLoadDate: "2026-03-12" },
  { id: 30, accountName: "Victorino Lim",         accountNumber: "88005004", ccaNumber: "CCA-5004",  address: "Brgy. Malapad, Nasugbu, Batangas",        phone: "09545678904", role: "user", created_at: "2025-08-30", location: "Nasugbu",   lastLoadDate: "2026-01-15" },
  // ── Lemery (4) ──
  { id: 31, accountName: "Esperanza Gutierrez",   accountNumber: "88006001", ccaNumber: "CCA-6001",  address: "Brgy. Poblacion I, Lemery, Batangas",     phone: "09556789001", role: "user", created_at: "2025-12-05", location: "Lemery",    lastLoadDate: "2026-03-17" },
  { id: 32, accountName: "Timoteo Ramos",         accountNumber: "88006002", ccaNumber: "CCA-6002",  address: "Brgy. Bagong Sikat, Lemery, Batangas",    phone: "09556789002", role: "user", created_at: "2025-07-08", location: "Lemery",    lastLoadDate: "2026-01-12" },
  { id: 33, accountName: "Corazon Macabenta",     accountNumber: "88006003", ccaNumber: "CCA-6003",  address: "Brgy. Malapad, Lemery, Batangas",         phone: "09556789003", role: "user", created_at: "2025-09-16", location: "Lemery",    lastLoadDate: "2026-03-03" },
  { id: 34, accountName: "Felicisimo Aguilar",    accountNumber: "88006004", ccaNumber: "CCA-6004",  address: "Brgy. Sabang, Lemery, Batangas",          phone: "09556789004", role: "user", created_at: "2025-10-25", location: "Lemery",    lastLoadDate: "2026-02-15" },
];

const initialTickets: Ticket[] = [
  { id: 1041, user_id: 3,  accountName: "Maria Santos",          accountNumber: "88001103", category: "Connection Issue",    subject: "Complete signal loss at my unit",               status: "Received",      location: "Balayan",   created_at: "2026-03-22 08:05:00", updated_at: null },
  { id: 1040, user_id: 11, accountName: "Trisha Macalindong",    accountNumber: "88001111", category: "Technical Problem",   subject: "Channel keeps buffering every night",            status: "Received",      location: "Balayan",   created_at: "2026-03-21 20:30:00", updated_at: null },
  { id: 1039, user_id: 5,  accountName: "Ana Dela Cruz",         accountNumber: "88001105", category: "Billing Concern",     subject: "Double charged for this month",                  status: "Under Review",  location: "Balayan",   created_at: "2026-03-21 14:00:00", updated_at: "2026-03-22 09:00:00" },
  { id: 1038, user_id: 6,  accountName: "Roberto Fernandez",     accountNumber: "88001106", category: "Technician Request",  subject: "Cable wire snapped — needs physical repair",     status: "Attending",     location: "Balayan",   created_at: "2026-03-20 11:45:00", updated_at: "2026-03-21 08:00:00" },
  { id: 1037, user_id: 7,  accountName: "Carmen Villanueva",     accountNumber: "88001107", category: "Technical Problem",   subject: "Remote control not responding to channel",       status: "Received",      location: "Balayan",   created_at: "2026-03-20 09:15:00", updated_at: null },
  { id: 1036, user_id: 8,  accountName: "Eduardo Macalindong",   accountNumber: "88001108", category: "Connection Issue",    subject: "No signal after the typhoon last week",          status: "Under Review",  location: "Balayan",   created_at: "2026-03-19 16:00:00", updated_at: "2026-03-20 10:00:00" },
  { id: 1035, user_id: 9,  accountName: "Luzviminda Garcia",     accountNumber: "88001109", category: "Billing Concern",     subject: "Prepaid expired too early, only 25 days",        status: "Completed",     location: "Balayan",   created_at: "2026-03-18 10:00:00", updated_at: "2026-03-19 15:30:00" },
  { id: 1034, user_id: 4,  accountName: "Jose Reyes",            accountNumber: "88001104", category: "Technician Request",  subject: "Requesting dish realignment — signal is weak",   status: "Completed",     location: "Balayan",   created_at: "2026-03-17 08:30:00", updated_at: "2026-03-18 14:00:00" },
  { id: 1033, user_id: 10, accountName: "Antonio Cruz",          accountNumber: "88001110", category: "Technical Problem",   subject: "Specific channels are pixelated",                status: "Completed",     location: "Balayan",   created_at: "2026-03-15 13:45:00", updated_at: "2026-03-16 11:00:00" },
  { id: 1032, user_id: 12, accountName: "Rosario Buenaventura",  accountNumber: "88001112", category: "Billing Concern",     subject: "Inquiry about next billing period",              status: "Completed",     location: "Balayan",   created_at: "2026-03-14 09:00:00", updated_at: "2026-03-15 10:00:00" },
  { id: 1031, user_id: 13, accountName: "Danilo Peralta",        accountNumber: "88001113", category: "Connection Issue",    subject: "No connection since yesterday afternoon",        status: "Received",      location: "Balayan",   created_at: "2026-03-22 07:00:00", updated_at: null },
  { id: 1030, user_id: 14, accountName: "Felicidad Aquino",      accountNumber: "88001114", category: "Technical Problem",   subject: "Sumabit yung ibon sa cable",                     status: "Completed",     location: "Balayan",   created_at: "2025-12-16 08:12:26", updated_at: "2025-12-16 08:29:13" },
  // Calaca
  { id: 1029, user_id: 17, accountName: "Maricel Viernes",       accountNumber: "88002002", category: "Connection Issue",    subject: "Intermittent signal loss — raining season",      status: "Received",      location: "Calaca",    created_at: "2026-03-22 09:00:00", updated_at: null },
  { id: 1028, user_id: 16, accountName: "Ricardo Panganiban",    accountNumber: "88002001", category: "Billing Concern",     subject: "Plan expired before expected date",              status: "Under Review",  location: "Calaca",    created_at: "2026-03-20 14:00:00", updated_at: "2026-03-21 10:00:00" },
  { id: 1027, user_id: 19, accountName: "Gloria Mendez",         accountNumber: "88002004", category: "Technical Problem",   subject: "Box shows E17 error code",                       status: "Attending",     location: "Calaca",    created_at: "2026-03-18 11:00:00", updated_at: "2026-03-19 08:00:00" },
  // Lian
  { id: 1026, user_id: 21, accountName: "Florencia Domingo",     accountNumber: "88003002", category: "Connection Issue",    subject: "No signal since typhoon passed through Lian",    status: "Received",      location: "Lian",      created_at: "2026-03-22 10:00:00", updated_at: null },
  { id: 1025, user_id: 20, accountName: "Ronaldo Castillo",      accountNumber: "88003001", category: "Billing Concern",     subject: "Overcharged on my last reload — need refund",    status: "Completed",     location: "Lian",      created_at: "2026-03-15 09:00:00", updated_at: "2026-03-17 11:00:00" },
  // Calatagan
  { id: 1024, user_id: 24, accountName: "Romulo Bernardo",       accountNumber: "88004002", category: "Technical Problem",   subject: "Box freezes on HD channels — not on SD",         status: "Under Review",  location: "Calatagan", created_at: "2026-03-21 08:00:00", updated_at: "2026-03-22 07:00:00" },
  { id: 1023, user_id: 26, accountName: "Isidro Magsino",        accountNumber: "88004004", category: "Technician Request",  subject: "Dish needs realignment after strong wind",        status: "Attending",     location: "Calatagan", created_at: "2026-03-19 13:00:00", updated_at: "2026-03-20 09:00:00" },
  // Nasugbu
  { id: 1022, user_id: 28, accountName: "Alejandro Dela Rosa",   accountNumber: "88005002", category: "Connection Issue",    subject: "Signal drops every evening — 7PM onwards",       status: "Received",      location: "Nasugbu",   created_at: "2026-03-22 11:00:00", updated_at: null },
  { id: 1021, user_id: 30, accountName: "Victorino Lim",         accountNumber: "88005004", category: "Billing Concern",     subject: "Account not reflecting latest load",             status: "Completed",     location: "Nasugbu",   created_at: "2026-03-14 10:00:00", updated_at: "2026-03-16 14:00:00" },
  // Lemery
  { id: 1020, user_id: 32, accountName: "Timoteo Ramos",         accountNumber: "88006002", category: "Technical Problem",   subject: "Remote buttons unresponsive after power outage", status: "Received",      location: "Lemery",    created_at: "2026-03-22 12:00:00", updated_at: null },
  { id: 1019, user_id: 34, accountName: "Felicisimo Aguilar",    accountNumber: "88006004", category: "Connection Issue",    subject: "Complete signal loss — whole barangay affected", status: "Under Review",  location: "Lemery",    created_at: "2026-03-21 15:00:00", updated_at: "2026-03-22 08:00:00" },
  // Loyd's historical tickets (user_id 1)
  { id: 19,   user_id: 1,  accountName: "Loyd Descallar",        accountNumber: "88773322", category: "Technical Problem",   subject: "Channel not loading",                            status: "Completed",     location: "Balayan",   created_at: "2025-12-16 08:30:00", updated_at: "2025-12-16 08:30:52" },
  { id: 18,   user_id: 1,  accountName: "Loyd Descallar",        accountNumber: "88773322", category: "Technician Request",  subject: "Sumabit yung ibon sa cable",                     status: "Completed",     location: "Balayan",   created_at: "2025-12-16 08:12:26", updated_at: "2025-12-16 08:29:13" },
  { id: 17,   user_id: 1,  accountName: "Loyd Descallar",        accountNumber: "88773322", category: "Billing Concern",     subject: "Walang pambayad",                                status: "Received",      location: "Balayan",   created_at: "2025-12-16 08:00:09", updated_at: null },
  { id: 16,   user_id: 1,  accountName: "Loyd Descallar",        accountNumber: "88773322", category: "Connection Issue",    subject: "No internet connection at all",                  status: "Received",      location: "Balayan",   created_at: "2025-12-16 07:44:44", updated_at: null },
];

const initialTicketMessages: Record<number, TicketMessage[]> = {
  1041: [
    { id: 1, sender_role: "user",  message: "Good morning po. Nawala na yung signal ko kanina pa.",               created_at: "2026-03-22 08:05:00" },
    { id: 2, sender_role: "admin", message: "Good morning! We received your concern. Our team is now checking the signal status in your area.", created_at: "2026-03-22 08:10:00" },
  ],
  1038: [
    { id: 1, sender_role: "user",  message: "Technician Request — Cable wire snapped near the roof. Needs physical repair.", created_at: "2026-03-20 11:45:00" },
    { id: 2, sender_role: "admin", message: "Received! A technician has been assigned and will visit on March 23. Please stay available.", created_at: "2026-03-20 12:00:00" },
  ],
  1039: [
    { id: 1, sender_role: "user",  message: "I was double charged this month. My bank shows two deductions of ₱300 each.", created_at: "2026-03-21 14:00:00" },
    { id: 2, sender_role: "admin", message: "We are now reviewing your billing records. Can you send a screenshot of the charges? It helps us resolve it faster.", created_at: "2026-03-22 09:00:00" },
  ],
  1036: [
    { id: 1, sender_role: "user",  message: "Wala na kaming signal since typhoon last week. Lahat ng channels — black screen.", created_at: "2026-03-19 16:00:00" },
    { id: 2, sender_role: "admin", message: "We are currently reviewing your case. It may be a dish alignment issue due to strong winds. We will assess remotely first before dispatching.", created_at: "2026-03-20 10:00:00" },
  ],
};

const initialTechRequests: TechRequest[] = [
  { id: 1, user_id: 6,  accountNumber: "88001106", contactName: "Roberto Fernandez",   contactPhone: "09471234570", issueDescription: "Cable wire snapped near the roof — needs physical repair. Wire has been damaged since the last storm.", location: "Balayan",   barangay: "Brgy. Canda, Balayan, Batangas",          status: "Attending",  created_at: "2026-03-20 11:45:00", updated_at: "2026-03-21 08:00:00", scheduledDate: "2026-03-23", assignedTech: "Juan Mendez" },
  { id: 2, user_id: 8,  accountNumber: "88001108", contactName: "Eduardo Macalindong", contactPhone: "09671234572", issueDescription: "No signal after the typhoon last week. Dish may have shifted. All channels are black screen.",           location: "Balayan",   barangay: "Brgy. Bagong Tubig, Balayan, Batangas",   status: "Received",   created_at: "2026-03-19 16:00:00", updated_at: null,                  scheduledDate: null,         assignedTech: null },
  { id: 3, user_id: 11, accountNumber: "10000011", contactName: "Jermar Julongbayan",  contactPhone: "09755718056", issueDescription: "Requesting dish realignment. Signal has been weak for 2 weeks especially during rain.",               location: "Balayan",   barangay: "Brgy. Caloocan, Balayan, Batangas",       status: "Received",   created_at: "2026-03-21 14:30:00", updated_at: null,                  scheduledDate: null,         assignedTech: null },
  { id: 4, user_id: 11, accountNumber: "88001111", contactName: "Trisha Macalindong",  contactPhone: "09660026266", issueDescription: "Sumabit yung ibon sa cable. Kailangan ng bagong wire installation.",                                  location: "Balayan",   barangay: "Brgy. Caloocan, Balayan, Batangas",       status: "Completed",  created_at: "2025-12-16 08:12:26", updated_at: "2025-12-18 16:00:00", scheduledDate: "2025-12-18", assignedTech: "Pedro Reyes" },
  { id: 5, user_id: 4,  accountNumber: "88001104", contactName: "Jose Reyes",           contactPhone: "09271234568", issueDescription: "Dish realignment request. Nagkakaroon ng signal loss tuwing gabi. Kelangan ng adjustment.",            location: "Balayan",   barangay: "Brgy. Sampaga, Balayan, Batangas",        status: "Completed",  created_at: "2026-03-17 08:30:00", updated_at: "2026-03-18 14:00:00", scheduledDate: "2026-03-18", assignedTech: "Mario Cruz" },
  { id: 6, user_id: 7,  accountNumber: "88001107", contactName: "Carmen Villanueva",    contactPhone: "09571234571", issueDescription: "LNB replacement needed. Old LNB is malfunctioning — signal drops to 0% intermittently.",              location: "Balayan",   barangay: "Brgy. Mabini, Balayan, Batangas",         status: "Cancelled",  created_at: "2026-03-15 10:00:00", updated_at: "2026-03-15 14:00:00", scheduledDate: null,         assignedTech: null },
  { id: 7, user_id: 9,  accountNumber: "88001109", contactName: "Luzviminda Garcia",    contactPhone: "09771234573", issueDescription: "New installation request. Moving to new address. Needs complete dish and cable setup.",                location: "Balayan",   barangay: "Brgy. Lucban, Balayan, Batangas",         status: "Attending",  created_at: "2026-03-22 09:00:00", updated_at: "2026-03-22 10:00:00", scheduledDate: "2026-03-25", assignedTech: "Juan Mendez" },
  { id: 8, user_id: 26, accountNumber: "88004004", contactName: "Isidro Magsino",       contactPhone: "09534567804", issueDescription: "Dish needs realignment after strong wind. Signal quality dropped from 80% to 20%.",                   location: "Calatagan", barangay: "Brgy. Poblacion, Calatagan, Batangas",    status: "Attending",  created_at: "2026-03-19 13:00:00", updated_at: "2026-03-20 09:00:00", scheduledDate: "2026-03-24", assignedTech: "Mario Cruz" },
  { id: 9, user_id: 21, accountNumber: "88003002", contactName: "Florencia Domingo",    contactPhone: "09523456702", issueDescription: "No signal since typhoon — dish likely moved. Needs on-site check.",                                  location: "Lian",      barangay: "Brgy. Malapad, Lian, Batangas",           status: "Received",   created_at: "2026-03-22 10:00:00", updated_at: null,                  scheduledDate: null,         assignedTech: null },
  { id: 10, user_id: 34, accountNumber: "88006004", contactName: "Felicisimo Aguilar",  contactPhone: "09556789004", issueDescription: "Whole barangay affected — signal loss. Possibly a common cable issue.",                              location: "Lemery",    barangay: "Brgy. Sabang, Lemery, Batangas",          status: "Under Review",created_at: "2026-03-21 15:00:00", updated_at: "2026-03-22 08:00:00", scheduledDate: null,         assignedTech: null },
];

const initialTransactions: Transaction[] = [
  { id: 1,  reference_no: "REF-20260322-10041", account_number: "88773322", account_name: "Loyd Descallar",       plan_id: "1000", plan_name: "Load 1000", amount: 1000, payment_method: "GCash", processed_by: "Admin John D.", transaction_date: "2026-03-22 10:32:23", validity_days: 30, expiry_date: "2026-04-21", status: "completed", location: "Balayan" },
  { id: 2,  reference_no: "REF-20260321-10038", account_number: "88001103", account_name: "Maria Santos",         plan_id: "500",  plan_name: "Load 500",  amount: 500,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-21 14:15:00", validity_days: 30, expiry_date: "2026-04-20", status: "completed", location: "Balayan" },
  { id: 3,  reference_no: "REF-20260320-10035", account_number: "88001111", account_name: "Trisha Macalindong",   plan_id: "300",  plan_name: "Load 300",  amount: 300,  payment_method: "Maya",  processed_by: "Admin John D.", transaction_date: "2026-03-20 09:45:00", validity_days: 30, expiry_date: "2026-04-19", status: "completed", location: "Balayan" },
  { id: 4,  reference_no: "REF-20260319-10032", account_number: "88001106", account_name: "Roberto Fernandez",    plan_id: "200",  plan_name: "Load 200",  amount: 200,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-19 11:00:00", validity_days: 30, expiry_date: "2026-04-18", status: "completed", location: "Balayan" },
  { id: 5,  reference_no: "REF-20260318-10028", account_number: "88001112", account_name: "Rosario Buenaventura", plan_id: "800",  plan_name: "Load 800",  amount: 800,  payment_method: "GCash", processed_by: "Admin John D.", transaction_date: "2026-03-18 16:30:00", validity_days: 30, expiry_date: "2026-04-17", status: "completed", location: "Balayan" },
  { id: 6,  reference_no: "REF-20260317-10024", account_number: "88001104", account_name: "Jose Reyes",           plan_id: "200",  plan_name: "Load 200",  amount: 200,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-17 08:20:00", validity_days: 30, expiry_date: "2026-04-16", status: "completed", location: "Balayan" },
  { id: 7,  reference_no: "REF-20260316-10021", account_number: "10000011", account_name: "Jermar Julongbayan",   plan_id: "450",  plan_name: "Load 450",  amount: 450,  payment_method: "GCash", processed_by: "Admin John D.", transaction_date: "2026-03-16 13:10:00", validity_days: 30, expiry_date: "2026-04-15", status: "completed", location: "Balayan" },
  { id: 8,  reference_no: "REF-20260315-10018", account_number: "88001109", account_name: "Luzviminda Garcia",    plan_id: "200",  plan_name: "Load 200",  amount: 200,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-15 10:00:00", validity_days: 30, expiry_date: "2026-04-14", status: "completed", location: "Balayan" },
  { id: 9,  reference_no: "REF-20260314-10015", account_number: "88001108", account_name: "Eduardo Macalindong",  plan_id: "600",  plan_name: "Load 600",  amount: 600,  payment_method: "Maya",  processed_by: "Admin John D.", transaction_date: "2026-03-14 15:45:00", validity_days: 30, expiry_date: "2026-04-13", status: "completed", location: "Balayan" },
  { id: 10, reference_no: "REF-20260313-10012", account_number: "88001107", account_name: "Carmen Villanueva",    plan_id: "300",  plan_name: "Load 300",  amount: 300,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-13 09:30:00", validity_days: 30, expiry_date: "2026-04-12", status: "completed", location: "Balayan" },
  { id: 11, reference_no: "REF-20260312-10009", account_number: "88001115", account_name: "Benjamin Robles",      plan_id: "200",  plan_name: "Load 200",  amount: 200,  payment_method: "GCash", processed_by: "Admin John D.", transaction_date: "2026-03-12 11:20:00", validity_days: 30, expiry_date: "2026-04-11", status: "pending",   location: "Balayan" },
  { id: 12, reference_no: "REF-20260311-10006", account_number: "88001114", account_name: "Felicidad Aquino",     plan_id: "1000", plan_name: "Load 1000", amount: 1000, payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-11 14:00:00", validity_days: 30, expiry_date: "2026-04-10", status: "completed", location: "Balayan" },
  { id: 13, reference_no: "REF-20260310-10003", account_number: "88001113", account_name: "Danilo Peralta",       plan_id: "500",  plan_name: "Load 500",  amount: 500,  payment_method: "Maya",  processed_by: "Admin John D.", transaction_date: "2026-03-10 16:00:00", validity_days: 30, expiry_date: "2026-04-09", status: "failed",    location: "Balayan" },
  { id: 14, reference_no: "REF-20260309-09999", account_number: "88001110", account_name: "Antonio Cruz",         plan_id: "800",  plan_name: "Load 800",  amount: 800,  payment_method: "GCash", processed_by: "Admin John D.", transaction_date: "2026-03-09 10:45:00", validity_days: 30, expiry_date: "2026-04-08", status: "completed", location: "Balayan" },
  { id: 15, reference_no: "REF-20260308-09995", account_number: "88001105", account_name: "Ana Dela Cruz",        plan_id: "200",  plan_name: "Load 200",  amount: 200,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-08 09:00:00", validity_days: 30, expiry_date: "2026-04-07", status: "completed", location: "Balayan" },
  // New customers — other locations (March 2026)
  { id: 16, reference_no: "REF-20260318-10051", account_number: "88002001", account_name: "Ricardo Panganiban",   plan_id: "300",  plan_name: "Load 300",  amount: 300,  payment_method: "GCash", processed_by: "Admin John D.", transaction_date: "2026-03-18 10:00:00", validity_days: 30, expiry_date: "2026-04-17", status: "completed", location: "Calaca" },
  { id: 17, reference_no: "REF-20260310-10052", account_number: "88002003", account_name: "Ernesto Salcedo",      plan_id: "200",  plan_name: "Load 200",  amount: 200,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-10 11:00:00", validity_days: 30, expiry_date: "2026-04-09", status: "completed", location: "Calaca" },
  { id: 18, reference_no: "REF-20260315-10053", account_number: "88003001", account_name: "Ronaldo Castillo",     plan_id: "450",  plan_name: "Load 450",  amount: 450,  payment_method: "Maya",  processed_by: "Admin John D.", transaction_date: "2026-03-15 09:30:00", validity_days: 30, expiry_date: "2026-04-14", status: "completed", location: "Lian" },
  { id: 19, reference_no: "REF-20260308-10054", account_number: "88003003", account_name: "Benigno Santos",       plan_id: "300",  plan_name: "Load 300",  amount: 300,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-08 14:00:00", validity_days: 30, expiry_date: "2026-04-07", status: "completed", location: "Lian" },
  { id: 20, reference_no: "REF-20260320-10055", account_number: "88004001", account_name: "Patricia Villanueva",  plan_id: "500",  plan_name: "Load 500",  amount: 500,  payment_method: "GCash", processed_by: "Admin John D.", transaction_date: "2026-03-20 08:00:00", validity_days: 30, expiry_date: "2026-04-19", status: "completed", location: "Calatagan" },
  { id: 21, reference_no: "REF-20260305-10056", account_number: "88004003", account_name: "Natividad Reyes",      plan_id: "200",  plan_name: "Load 200",  amount: 200,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-05 10:00:00", validity_days: 30, expiry_date: "2026-04-04", status: "completed", location: "Calatagan" },
  { id: 22, reference_no: "REF-20260316-10057", account_number: "88005001", account_name: "Concepcion Torres",    plan_id: "600",  plan_name: "Load 600",  amount: 600,  payment_method: "GCash", processed_by: "Admin John D.", transaction_date: "2026-03-16 11:00:00", validity_days: 30, expiry_date: "2026-04-15", status: "completed", location: "Nasugbu" },
  { id: 23, reference_no: "REF-20260312-10058", account_number: "88005003", account_name: "Remedios Cruz",        plan_id: "300",  plan_name: "Load 300",  amount: 300,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-12 15:00:00", validity_days: 30, expiry_date: "2026-04-11", status: "completed", location: "Nasugbu" },
  { id: 24, reference_no: "REF-20260317-10059", account_number: "88006001", account_name: "Esperanza Gutierrez",  plan_id: "800",  plan_name: "Load 800",  amount: 800,  payment_method: "Maya",  processed_by: "Admin John D.", transaction_date: "2026-03-17 09:00:00", validity_days: 30, expiry_date: "2026-04-16", status: "completed", location: "Lemery" },
  { id: 25, reference_no: "REF-20260303-10060", account_number: "88006003", account_name: "Corazon Macabenta",    plan_id: "200",  plan_name: "Load 200",  amount: 200,  payment_method: "Cash",  processed_by: "Admin John D.", transaction_date: "2026-03-03 08:00:00", validity_days: 30, expiry_date: "2026-04-02", status: "completed", location: "Lemery" },
];

const initialLoadRequests: LoadRequest[] = [
  { id: 2001, account_number: "88773322", account_name: "Loyd Descallar",     plan_name: "Load 500",  amount: 500,  payment_method: "GCash", reference_no: "GCX20260228145623", receipt_photo: null, screen_photo: null, diagnostic_result: "Please Subscribe", status: "Completed",    location: "Balayan",  created_at: "2026-02-28 14:56:23", updated_at: "2026-02-28 16:30:00" },
  { id: 2002, account_number: "88773322", account_name: "Loyd Descallar",     plan_name: "Load 300",  amount: 300,  payment_method: "Maya",  reference_no: "MYA20260115103412", receipt_photo: null, screen_photo: null, diagnostic_result: null,               status: "Completed",    location: "Balayan",  created_at: "2026-01-15 10:34:12", updated_at: "2026-01-15 11:45:00" },
  { id: 2003, account_number: "88773322", account_name: "Loyd Descallar",     plan_name: "Load 1000", amount: 1000, payment_method: "GCash", reference_no: "GCX20260320091234", receipt_photo: null, screen_photo: null, diagnostic_result: "Please Subscribe", status: "Under Review", location: "Balayan",  created_at: "2026-03-20 09:12:34", updated_at: "2026-03-21 08:00:00" },
  { id: 2004, account_number: "88001103", account_name: "Maria Santos",       plan_name: "Load 500",  amount: 500,  payment_method: "GCash", reference_no: "GCX20260321162345", receipt_photo: null, screen_photo: null, diagnostic_result: "Please Subscribe", status: "Received",     location: "Balayan",  created_at: "2026-03-21 16:23:45", updated_at: null },
  { id: 2005, account_number: "88002001", account_name: "Ricardo Panganiban", plan_name: "Load 300",  amount: 300,  payment_method: "Maya",  reference_no: "MYA20260322091111", receipt_photo: null, screen_photo: null, diagnostic_result: "Please Subscribe", status: "Received",     location: "Calaca",   created_at: "2026-03-22 09:11:11", updated_at: null },
  { id: 2006, account_number: "88001111", account_name: "Trisha Macalindong", plan_name: "Load 800",  amount: 800,  payment_method: "GCash", reference_no: "GCX20260319143322", receipt_photo: null, screen_photo: null, diagnostic_result: null,               status: "Attending",    location: "Balayan",  created_at: "2026-03-19 14:33:22", updated_at: "2026-03-20 10:00:00" },
  { id: 2007, account_number: "88003001", account_name: "Ronaldo Castillo",   plan_name: "Load 200",  amount: 200,  payment_method: "Maya",  reference_no: "MYA20260317082200", receipt_photo: null, screen_photo: null, diagnostic_result: "Please Subscribe", status: "Completed",    location: "Lian",     created_at: "2026-03-17 08:22:00", updated_at: "2026-03-17 10:00:00" },
  { id: 2008, account_number: "88005001", account_name: "Concepcion Torres",  plan_name: "Load 600",  amount: 600,  payment_method: "GCash", reference_no: "GCX20260322113344", receipt_photo: null, screen_photo: null, diagnostic_result: "Please Subscribe", status: "Received",     location: "Nasugbu",  created_at: "2026-03-22 11:33:44", updated_at: null },
];

const initialNotifications: UserNotification[] = [
  { id: 1, account_number: "88773322", message: "Your Load 1000 request is now Under Review. Our team is verifying your payment.",  type: "info",    read: false, created_at: "2026-03-21 08:00:00", load_request_id: 2003 },
  { id: 2, account_number: "88773322", message: "Your Load 500 request has been Completed! Your Cignal account is now active.",      type: "success", read: true,  created_at: "2026-02-28 16:30:00", load_request_id: 2001 },
];

// ─── COMPUTE PLAN POPULARITY from transactions (current month) ────────────
function computePopularity(txs: Transaction[]): Record<string, number> {
  const pop: Record<string, number> = { "200": 0, "300": 0, "450": 0, "500": 0, "600": 0, "800": 0, "1000": 0 };
  const currentMonth = "2026-03"; // prototype fixed month
  txs
    .filter((t) => t.transaction_date.startsWith(currentMonth) && (t.status === "completed" || t.status === "pending"))
    .forEach((t) => { if (t.plan_id in pop) pop[t.plan_id]++; });
  return pop;
}

// ─── CONTEXT ─────────────────────────────────────────────────────────────
interface AppContextType {
  tickets: Ticket[];
  ticketMessages: Record<number, TicketMessage[]>;
  techRequests: TechRequest[];
  customers: Customer[];
  transactions: Transaction[];
  planPopularity: Record<string, number>;
  loadRequests: LoadRequest[];
  notifications: UserNotification[];

  updateTicketStatus: (id: number, status: TicketStatus) => void;
  addTicket: (t: Omit<Ticket, "id">) => number;
  addTicketMessage: (ticketId: number, msg: Omit<TicketMessage, "id">) => void;

  updateTechRequestStatus: (id: number, status: TechStatus) => void;
  addTechRequest: (r: Omit<TechRequest, "id">) => number;

  addCustomer: (c: Omit<Customer, "id">) => void;
  updateCustomer: (id: number, data: Partial<Customer>) => void;
  deleteCustomer: (id: number) => void;

  addTransaction: (tx: Omit<Transaction, "id">) => void;

  addLoadRequest: (r: Omit<LoadRequest, "id">) => number;
  updateLoadRequestStatus: (id: number, status: LoadRequestStatus) => void;
  addNotification: (n: Omit<UserNotification, "id">) => void;
  markNotificationsRead: (accountNumber: string) => void;
  getUnreadNotifCount: (accountNumber: string) => number;

  getCustomerActivityStatus: (lastLoadDate: string | null) => CustomerStatus;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [tickets,        setTickets]        = useState<Ticket[]>(initialTickets);
  const [ticketMessages, setTicketMessages] = useState<Record<number, TicketMessage[]>>(initialTicketMessages);
  const [techRequests,   setTechRequests]   = useState<TechRequest[]>(initialTechRequests);
  const [customers,      setCustomers]      = useState<Customer[]>(initialCustomers);
  const [transactions,   setTransactions]   = useState<Transaction[]>(initialTransactions);
  const [loadRequests,   setLoadRequests]   = useState<LoadRequest[]>(initialLoadRequests);
  const [notifications,  setNotifications]  = useState<UserNotification[]>(initialNotifications);

  const planPopularity = computePopularity(transactions);

  const updateTicketStatus = useCallback((id: number, status: TicketStatus) => {
    setTickets((prev) => prev.map((t) => t.id === id ? { ...t, status, updated_at: nowStr() } : t));
  }, []);

  const addTicket = useCallback((t: Omit<Ticket, "id">): number => {
    const id = Date.now();
    setTickets((prev) => [{ ...t, id }, ...prev]);
    return id;
  }, []);

  const addTicketMessage = useCallback((ticketId: number, msg: Omit<TicketMessage, "id">) => {
    setTicketMessages((prev) => ({
      ...prev,
      [ticketId]: [...(prev[ticketId] || []), { ...msg, id: Date.now() }],
    }));
  }, []);

  const updateTechRequestStatus = useCallback((id: number, status: TechStatus) => {
    setTechRequests((prev) => prev.map((r) => r.id === id ? { ...r, status, updated_at: nowStr() } : r));
  }, []);

  const addTechRequest = useCallback((r: Omit<TechRequest, "id">): number => {
    const id = Date.now();
    setTechRequests((prev) => [{ ...r, id }, ...prev]);
    return id;
  }, []);

  const addCustomer = useCallback((c: Omit<Customer, "id">) => {
    setCustomers((prev) => [{ ...c, id: Date.now() }, ...prev]);
  }, []);

  const updateCustomer = useCallback((id: number, data: Partial<Customer>) => {
    setCustomers((prev) => prev.map((c) => c.id === id ? { ...c, ...data } : c));
  }, []);

  const deleteCustomer = useCallback((id: number) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addTransaction = useCallback((tx: Omit<Transaction, "id">) => {
    const newTx = { ...tx, id: Date.now() };
    setTransactions((prev) => [newTx, ...prev]);
    // Update lastLoadDate for the customer
    setCustomers((prev) =>
      prev.map((c) =>
        c.accountNumber === tx.account_number
          ? { ...c, lastLoadDate: tx.transaction_date.split(" ")[0] }
          : c
      )
    );
  }, []);

  const addLoadRequest = useCallback((r: Omit<LoadRequest, "id">): number => {
    const id = Date.now();
    setLoadRequests((prev) => [{ ...r, id }, ...prev]);
    return id;
  }, []);

  const updateLoadRequestStatus = useCallback((id: number, status: LoadRequestStatus) => {
    setLoadRequests((prev) => prev.map((r) => r.id === id ? { ...r, status, updated_at: nowStr() } : r));
  }, []);

  const addNotification = useCallback((n: Omit<UserNotification, "id">) => {
    setNotifications((prev) => [{ ...n, id: Date.now() }, ...prev]);
  }, []);

  const markNotificationsRead = useCallback((accountNumber: string) => {
    setNotifications((prev) => prev.map((n) => n.account_number === accountNumber ? { ...n, read: true } : n));
  }, []);

  const getUnreadNotifCount = useCallback((accountNumber: string): number => {
    return notifications.filter((n) => n.account_number === accountNumber && !n.read).length;
  }, [notifications]);

  return (
    <AppContext.Provider value={{
      tickets, ticketMessages, techRequests, customers, transactions, planPopularity,
      loadRequests, notifications,
      updateTicketStatus, addTicket, addTicketMessage,
      updateTechRequestStatus, addTechRequest,
      addCustomer, updateCustomer, deleteCustomer,
      addTransaction,
      addLoadRequest, updateLoadRequestStatus,
      addNotification, markNotificationsRead, getUnreadNotifCount,
      getCustomerActivityStatus,
    }}>
      {children}
    </AppContext.Provider>
  );
}

// Safe fallback — used when component is previewed outside the full app tree
const SAFE_STORE_DEFAULTS: AppContextType = {
  tickets: [], ticketMessages: {}, techRequests: [], customers: [],
  transactions: [], planPopularity: {}, loadRequests: [], notifications: [],
  updateTicketStatus:      () => {},
  addTicket:               () => 0,
  addTicketMessage:        () => {},
  updateTechRequestStatus: () => {},
  addTechRequest:          () => 0,
  addCustomer:             () => {},
  updateCustomer:          () => {},
  deleteCustomer:          () => {},
  addTransaction:          () => {},
  addLoadRequest:          () => 0,
  updateLoadRequestStatus: () => {},
  addNotification:         () => {},
  markNotificationsRead:   () => {},
  getUnreadNotifCount:     () => 0,
  getCustomerActivityStatus: () => "Inactive" as const,
};

export function useAppStore(): AppContextType {
  const ctx = useContext(AppContext);
  return ctx ?? SAFE_STORE_DEFAULTS;
}

// ─── MONTHLY ARCHIVE HELPERS (localStorage) ───────────────────────────────
export interface MonthlyArchive {
  monthKey: string;
  label: string;
  totalRevenue: number;
  totalTransactions: number;
  topPlan: string;
  newSubscribers: number;
  completedTickets: number;
  pendingTickets: number;
  completedTechRequests: number;
  planBreakdown: { plan: string; count: number; revenue: number }[];
  locationBreakdown: { location: string; revenue: number; transactions: number }[];
  dailyRevenue: { day: string; revenue: number }[];
}

const MOCK_ARCHIVES: MonthlyArchive[] = [
  {
    monthKey: "2025-10", label: "October 2025",
    totalRevenue: 7825, totalTransactions: 18, topPlan: "Load 300", newSubscribers: 2,
    completedTickets: 12, pendingTickets: 4, completedTechRequests: 5,
    planBreakdown: [{ plan: "Load 200", count: 4, revenue: 800 }, { plan: "Load 300", count: 7, revenue: 2100 }, { plan: "Load 450", count: 2, revenue: 900 }, { plan: "Load 500", count: 3, revenue: 1500 }, { plan: "Load 600", count: 1, revenue: 600 }, { plan: "Load 800", count: 1, revenue: 800 }, { plan: "Load 1000", count: 0, revenue: 0 }],
    locationBreakdown: [{ location: "Balayan", revenue: 6025, transactions: 14 }, { location: "Calaca", revenue: 900, transactions: 2 }, { location: "Lian", revenue: 300, transactions: 1 }, { location: "Calatagan", revenue: 300, transactions: 1 }, { location: "Nasugbu", revenue: 200, transactions: 0 }, { location: "Lemery", revenue: 100, transactions: 0 }],
    dailyRevenue: [{ day: "Oct 5", revenue: 500 }, { day: "Oct 10", revenue: 1200 }, { day: "Oct 15", revenue: 1500 }, { day: "Oct 20", revenue: 2100 }, { day: "Oct 25", revenue: 1625 }, { day: "Oct 31", revenue: 900 }],
  },
  {
    monthKey: "2025-11", label: "November 2025",
    totalRevenue: 12450, totalTransactions: 25, topPlan: "Load 500", newSubscribers: 3,
    completedTickets: 18, pendingTickets: 6, completedTechRequests: 7,
    planBreakdown: [{ plan: "Load 200", count: 5, revenue: 1000 }, { plan: "Load 300", count: 6, revenue: 1800 }, { plan: "Load 450", count: 3, revenue: 1350 }, { plan: "Load 500", count: 7, revenue: 3500 }, { plan: "Load 600", count: 2, revenue: 1200 }, { plan: "Load 800", count: 2, revenue: 1600 }, { plan: "Load 1000", count: 0, revenue: 0 }],
    locationBreakdown: [{ location: "Balayan", revenue: 9050, transactions: 18 }, { location: "Calaca", revenue: 1500, transactions: 3 }, { location: "Lian", revenue: 800, transactions: 2 }, { location: "Calatagan", revenue: 600, transactions: 1 }, { location: "Nasugbu", revenue: 300, transactions: 1 }, { location: "Lemery", revenue: 200, transactions: 0 }],
    dailyRevenue: [{ day: "Nov 5", revenue: 1200 }, { day: "Nov 10", revenue: 2100 }, { day: "Nov 15", revenue: 3200 }, { day: "Nov 20", revenue: 2500 }, { day: "Nov 25", revenue: 2100 }, { day: "Nov 30", revenue: 1350 }],
  },
  {
    monthKey: "2025-12", label: "December 2025",
    totalRevenue: 9200, totalTransactions: 20, topPlan: "Load 300", newSubscribers: 4,
    completedTickets: 14, pendingTickets: 5, completedTechRequests: 6,
    planBreakdown: [{ plan: "Load 200", count: 4, revenue: 800 }, { plan: "Load 300", count: 8, revenue: 2400 }, { plan: "Load 450", count: 2, revenue: 900 }, { plan: "Load 500", count: 3, revenue: 1500 }, { plan: "Load 600", count: 1, revenue: 600 }, { plan: "Load 800", count: 1, revenue: 800 }, { plan: "Load 1000", count: 1, revenue: 1000 }],
    locationBreakdown: [{ location: "Balayan", revenue: 7200, transactions: 16 }, { location: "Calaca", revenue: 800, transactions: 2 }, { location: "Lian", revenue: 600, transactions: 1 }, { location: "Calatagan", revenue: 300, transactions: 1 }, { location: "Nasugbu", revenue: 200, transactions: 0 }, { location: "Lemery", revenue: 100, transactions: 0 }],
    dailyRevenue: [{ day: "Dec 5", revenue: 900 }, { day: "Dec 10", revenue: 1800 }, { day: "Dec 15", revenue: 2500 }, { day: "Dec 20", revenue: 2100 }, { day: "Dec 25", revenue: 1100 }, { day: "Dec 31", revenue: 800 }],
  },
  {
    monthKey: "2026-01", label: "January 2026",
    totalRevenue: 14600, totalTransactions: 28, topPlan: "Load 500", newSubscribers: 2,
    completedTickets: 20, pendingTickets: 7, completedTechRequests: 9,
    planBreakdown: [{ plan: "Load 200", count: 6, revenue: 1200 }, { plan: "Load 300", count: 7, revenue: 2100 }, { plan: "Load 450", count: 4, revenue: 1800 }, { plan: "Load 500", count: 6, revenue: 3000 }, { plan: "Load 600", count: 2, revenue: 1200 }, { plan: "Load 800", count: 2, revenue: 1600 }, { plan: "Load 1000", count: 1, revenue: 1000 }],
    locationBreakdown: [{ location: "Balayan", revenue: 10600, transactions: 20 }, { location: "Calaca", revenue: 1800, transactions: 4 }, { location: "Lian", revenue: 900, transactions: 2 }, { location: "Calatagan", revenue: 800, transactions: 1 }, { location: "Nasugbu", revenue: 300, transactions: 1 }, { location: "Lemery", revenue: 200, transactions: 0 }],
    dailyRevenue: [{ day: "Jan 5", revenue: 2100 }, { day: "Jan 10", revenue: 3200 }, { day: "Jan 15", revenue: 3600 }, { day: "Jan 20", revenue: 2800 }, { day: "Jan 25", revenue: 1900 }, { day: "Jan 31", revenue: 1000 }],
  },
  {
    monthKey: "2026-02", label: "February 2026",
    totalRevenue: 11300, totalTransactions: 22, topPlan: "Load 300", newSubscribers: 1,
    completedTickets: 16, pendingTickets: 8, completedTechRequests: 7,
    planBreakdown: [{ plan: "Load 200", count: 5, revenue: 1000 }, { plan: "Load 300", count: 8, revenue: 2400 }, { plan: "Load 450", count: 3, revenue: 1350 }, { plan: "Load 500", count: 3, revenue: 1500 }, { plan: "Load 600", count: 1, revenue: 600 }, { plan: "Load 800", count: 1, revenue: 800 }, { plan: "Load 1000", count: 1, revenue: 1000 }],
    locationBreakdown: [{ location: "Balayan", revenue: 8300, transactions: 16 }, { location: "Calaca", revenue: 1200, transactions: 3 }, { location: "Lian", revenue: 750, transactions: 1 }, { location: "Calatagan", revenue: 600, transactions: 1 }, { location: "Nasugbu", revenue: 250, transactions: 1 }, { location: "Lemery", revenue: 200, transactions: 0 }],
    dailyRevenue: [{ day: "Feb 4", revenue: 1800 }, { day: "Feb 9", revenue: 2400 }, { day: "Feb 14", revenue: 2900 }, { day: "Feb 19", revenue: 2100 }, { day: "Feb 24", revenue: 1500 }, { day: "Feb 28", revenue: 600 }],
  },
];

export function getMonthlyArchives(): MonthlyArchive[] {
  try {
    const saved = localStorage.getItem("cignalcare_archives");
    if (saved) {
      const parsed: MonthlyArchive[] = JSON.parse(saved);
      const existingKeys = new Set(parsed.map((a) => a.monthKey));
      const merged = [
        ...MOCK_ARCHIVES.filter((m) => !existingKeys.has(m.monthKey)),
        ...parsed,
      ];
      return merged.sort((a, b) => b.monthKey.localeCompare(a.monthKey));
    }
  } catch { /* ignore */ }
  return [...MOCK_ARCHIVES].sort((a, b) => b.monthKey.localeCompare(a.monthKey));
}

export function saveMonthlyArchive(archive: MonthlyArchive) {
  const current = getMonthlyArchives().filter((a) => a.monthKey !== archive.monthKey);
  localStorage.setItem("cignalcare_archives", JSON.stringify([archive, ...current]));
}
