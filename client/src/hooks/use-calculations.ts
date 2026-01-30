import { useMutation, useQuery } from "@tanstack/react-query";
import { api, type CalculateRequest } from "@shared/routes";

// Define the response type based on the API contract
// Since it's a z.custom type in the schema, we define the interface here for TS
export interface RepaymentScheduleItem {
  month: number;
  date: string;
  payment: number;
  interest: number;
  principal: number;
  remainingDebt: number;
  oneTimePayment?: number;
}

export interface CalculationResult {
  schedule: RepaymentScheduleItem[];
  totalInterest: number;
  totalPayment: number;
  months: number;
}

export function useCalculateLoan() {
  return useMutation({
    mutationFn: async (data: CalculateRequest) => {
      const res = await fetch(api.calculations.calculate.path, {
        method: api.calculations.calculate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.calculations.calculate.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to calculate loan repayment");
      }

      return api.calculations.calculate.responses[200].parse(await res.json()) as CalculationResult;
    },
  });
}

export function useCalculationHistory() {
  return useQuery({
    queryKey: [api.calculations.list.path],
    queryFn: async () => {
      const res = await fetch(api.calculations.list.path);
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.calculations.list.responses[200].parse(await res.json());
    },
  });
}
