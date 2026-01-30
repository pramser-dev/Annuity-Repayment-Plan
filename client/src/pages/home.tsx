import { useState } from "react";
import { CalculatorForm } from "@/components/calculator-form";
import { ResultsSummary } from "@/components/results-summary";
import { RepaymentTable } from "@/components/repayment-table";
import { RepaymentChart } from "@/components/repayment-chart";
import { useCalculateLoan, type CalculationResult } from "@/hooks/use-calculations";
import { CalculateRequest } from "@shared/schema";
import { Loader2, LineChart, TableIcon, Settings2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
        <Tabs defaultValue="parameters" className="w-full">
          <TabsList className="grid w-full max-w-xl grid-cols-3 mb-6">
            <TabsTrigger value="parameters" className="flex items-center gap-2" data-testid="tab-parameters">
              <Settings2 className="h-4 w-4" />
              Loan Parameters
            </TabsTrigger>
            <TabsTrigger value="chart" className="flex items-center gap-2" data-testid="tab-chart" disabled={!result}>
              <LineChart className="h-4 w-4" />
              Amortization Curve
            </TabsTrigger>
            <TabsTrigger value="schedule" className="flex items-center gap-2" data-testid="tab-schedule" disabled={!result}>
              <TableIcon className="h-4 w-4" />
              Amortization Schedule
            </TabsTrigger>
          </TabsList>

          <TabsContent value="parameters" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <CalculatorForm onCalculate={handleCalculate} isPending={isPending} />
                
                {isPending && (
                  <div className="mt-6 flex items-center justify-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mr-2 text-primary" />
                    <p>Calculating...</p>
                  </div>
                )}
              </div>
              
              <div>
                {result && !isPending && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <ResultsSummary result={result} layout="grid" />
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="chart" className="mt-6">
            {result && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <ResultsSummary result={result} />
                <div className="h-[500px]">
                  <RepaymentChart data={result.schedule} />
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="schedule" className="mt-6">
            {result && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <ResultsSummary result={result} />
                <div className="h-[500px]">
                  <RepaymentTable schedule={result.schedule} />
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
