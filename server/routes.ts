import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { addMonths, format } from "date-fns";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Calculate endpoint
  app.post(api.calculations.calculate.path, async (req, res) => {
    try {
      const input = api.calculations.calculate.input.parse(req.body);
      
      const loanAmount = input.loanAmount;
      const interestRate = input.interestRate;
      const repaymentRate = input.repaymentRate;
      const oneTimePayment = input.oneTimePayment || 0;
      const startDate = input.startDate ? new Date(input.startDate) : new Date();

      // Calculation Logic
      let remainingDebt = loanAmount;
      const monthlyInterestRate = interestRate / 100 / 12;
      
      // Annuity Formula:
      // Yearly Annuity = Loan * (Interest% + Repayment%)
      // Monthly Payment = Yearly Annuity / 12
      // This monthly payment stays constant.
      const yearlyAnnuity = loanAmount * ((interestRate + repaymentRate) / 100);
      let monthlyPayment = yearlyAnnuity / 12;

      // Safety check: if monthly payment is less than interest, debt grows.
      // But with positive repayment rate, annuity is always > interest initially.
      // If repayment rate is 0 and oneTimePayment is 0, we have an infinite loop.
      if (monthlyPayment <= (loanAmount * monthlyInterestRate) && oneTimePayment === 0) {
         // Even if repayment rate is 0, if interest rate is > 0, monthly payment = interest.
         // Principal never decreases.
         if (repaymentRate <= 0) {
             return res.status(400).json({ 
                 message: "Repayment rate must be greater than 0 to reduce debt." 
             });
         }
      }

      const schedule: any[] = [];
      let totalInterest = 0;
      let totalPayment = 0;
      let month = 0;
      
      // Limit to 100 years to prevent infinite loops/crashes
      const MAX_MONTHS = 100 * 12; 

      while (remainingDebt > 0.01 && month < MAX_MONTHS) {
        month++;
        const currentDate = addMonths(startDate, month);
        
        let interestPortion = remainingDebt * monthlyInterestRate;
        let principalPortion = monthlyPayment - interestPortion;
        
        // Handle last month or if payment exceeds debt
        if (principalPortion > remainingDebt) {
          principalPortion = remainingDebt;
          monthlyPayment = interestPortion + principalPortion;
        }

        remainingDebt -= principalPortion;
        
        // Ensure precision issues don't keep it just above 0
        if (remainingDebt < 0.01) remainingDebt = 0;

        let currentOneTimePayment = 0;
        // Apply one-time payment at the end of every year (every 12th month)
        if (month % 12 === 0 && remainingDebt > 0 && oneTimePayment > 0) {
          currentOneTimePayment = oneTimePayment;
          if (currentOneTimePayment > remainingDebt) {
            currentOneTimePayment = remainingDebt;
          }
          remainingDebt -= currentOneTimePayment;
          if (remainingDebt < 0.01) remainingDebt = 0;
        }

        totalInterest += interestPortion;
        totalPayment += monthlyPayment + currentOneTimePayment;

        schedule.push({
          month,
          date: format(currentDate, 'yyyy-MM-dd'),
          payment: Number((monthlyPayment + currentOneTimePayment).toFixed(2)),
          interest: Number(interestPortion.toFixed(2)),
          principal: Number(principalPortion.toFixed(2)), // Regular principal portion
          remainingDebt: Number(remainingDebt.toFixed(2)),
          oneTimePayment: currentOneTimePayment > 0 ? Number(currentOneTimePayment.toFixed(2)) : undefined
        });
      }

      const result = {
        schedule,
        totalInterest: Number(totalInterest.toFixed(2)),
        totalPayment: Number(totalPayment.toFixed(2)),
        months: month
      };
      
      // Optionally save the calculation parameters to history
      // We don't await this to keep response fast, or we can await.
      // Since it's a light app, let's await to be safe.
      await storage.createCalculation({
        loanAmount: String(loanAmount),
        interestRate: String(interestRate),
        repaymentRate: String(repaymentRate),
        oneTimePayment: String(oneTimePayment),
      });

      res.json(result);

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // History endpoint
  app.get(api.calculations.list.path, async (req, res) => {
    const history = await storage.getCalculations();
    res.json(history);
  });

  return httpServer;
}
