import { useState } from "react";
import { CalculatorForm } from "@/components/calculator-form";
import { ResultsSummary } from "@/components/results-summary";
import { RepaymentTable } from "@/components/repayment-table";
import { RepaymentChart } from "@/components/repayment-chart";
import { useCalculateLoan, type CalculationResult } from "@/hooks/use-calculations";
import { CalculateRequest } from "@shared/schema";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const { mutate: calculate, isPending } = useCalculateLoan();

  const handleCalculate = (data: CalculateRequest) => {
    calculate(data, {
      onSuccess: (data) => setResult(data),
      onError: (error) => {
        console.error(error);
        // Toast handled globally usually, but good to log
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
              L
            </div>
            <h1 className="text-xl font-display font-bold tracking-tight text-foreground">
              LoanPlan
            </h1>
          </div>
          <div className="text-sm text-muted-foreground hidden sm:block">
            Professional Annuity Loan Calculator
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input Form */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-24">
              <CalculatorForm onCalculate={handleCalculate} isPending={isPending} />
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            {!result && isPending && (
              <div className="h-[400px] flex flex-col items-center justify-center text-muted-foreground animate-pulse">
                <Loader2 className="h-12 w-12 animate-spin mb-4 text-primary" />
                <p>Calculating your optimal repayment plan...</p>
              </div>
            )}

            {!result && !isPending && (
              <div className="h-[400px] flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-xl bg-white/50">
                <p>Enter loan details and click calculate to see the schedule.</p>
              </div>
            )}

            {result && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* 1. High Level Metrics */}
                <ResultsSummary result={result} />

                {/* 2. Visualization & Data */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 h-[500px]">
                  <div className="h-full">
                    <RepaymentChart data={result.schedule} />
                  </div>
                  <div className="h-full">
                    <RepaymentTable schedule={result.schedule} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
