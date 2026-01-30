import { pgTable, text, serial, integer, boolean, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
// We'll store calculation history
export const calculations = pgTable("calculations", {
  id: serial("id").primaryKey(),
  loanAmount: numeric("loan_amount").notNull(),
  interestRate: numeric("interest_rate").notNull(),
  repaymentRate: numeric("repayment_rate").notNull(),
  oneTimePayment: numeric("one_time_payment").default('0'),
  createdAt: timestamp("created_at").defaultNow(),
});

// === BASE SCHEMAS ===
export const insertCalculationSchema = createInsertSchema(calculations).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===

// Input for calculation
export const calculateSchema = z.object({
  loanAmount: z.number().min(1, "Loan amount must be positive"),
  interestRate: z.number().min(0, "Interest rate cannot be negative"),
  repaymentRate: z.number().min(0, "Repayment rate cannot be negative"),
  oneTimePayment: z.number().min(0).optional().default(0),
  startDate: z.string().optional(), // ISO date string, defaults to today
});

export type CalculateRequest = z.infer<typeof calculateSchema>;

// Output for calculation (The Schedule)
export interface RepaymentScheduleItem {
  month: number;
  date: string;
  payment: number;
  interest: number;
  principal: number; // The amount going to repayment
  remainingDebt: number;
  oneTimePayment?: number;
}

export interface CalculationResult {
  schedule: RepaymentScheduleItem[];
  totalInterest: number;
  totalPayment: number;
  months: number;
}

export type Calculation = typeof calculations.$inferSelect;
