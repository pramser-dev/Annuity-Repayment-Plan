import { db } from "./db";
import { calculations, type Calculation } from "@shared/schema";

export interface IStorage {
  createCalculation(calculation: Omit<Calculation, "id" | "createdAt">): Promise<Calculation>;
  getCalculations(): Promise<Calculation[]>;
}

export class DatabaseStorage implements IStorage {
  async createCalculation(calculation: Omit<Calculation, "id" | "createdAt">): Promise<Calculation> {
    const [result] = await db.insert(calculations).values(calculation).returning();
    return result;
  }

  async getCalculations(): Promise<Calculation[]> {
    return await db.select().from(calculations).orderBy(calculations.createdAt);
  }
}

export const storage = new DatabaseStorage();
