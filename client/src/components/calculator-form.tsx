import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { calculateSchema, type CalculateRequest } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { FormattedInput } from "@/components/ui/formatted-input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, RotateCcw } from "lucide-react";
import { useEffect } from "react";

interface CalculatorFormProps {
  onCalculate: (data: CalculateRequest) => void;
  isPending: boolean;
}

// Extend the schema for form handling (string inputs that need coercion)
const formSchema = z.object({
  loanAmount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, "Must be a positive number"),
  interestRate: z.string().refine((val) => !isNaN(Number(val)) && Number(val) >= 0, "Must be positive"),
  repaymentRate: z.string().refine((val) => !isNaN(Number(val)) && Number(val) >= 0, "Must be positive"),
  oneTimePayment: z.string().optional().refine((val) => !val || (!isNaN(Number(val)) && Number(val) >= 0), "Must be positive"),
});

type FormValues = z.infer<typeof formSchema>;

export function CalculatorForm({ onCalculate, isPending }: CalculatorFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      loanAmount: "100000",
      interestRate: "3.5",
      repaymentRate: "2.0",
      oneTimePayment: "0",
    },
  });

  function onSubmit(values: FormValues) {
    onCalculate({
      loanAmount: Number(values.loanAmount),
      interestRate: Number(values.interestRate),
      repaymentRate: Number(values.repaymentRate),
      oneTimePayment: values.oneTimePayment ? Number(values.oneTimePayment) : 0,
      startDate: new Date().toISOString(),
    });
  }

  // Auto-calculate on mount
  useEffect(() => {
    onSubmit(form.getValues());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card className="shadow-lg border-border/60 overflow-hidden h-full">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent" />
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Calculator className="h-5 w-5" />
          </div>
          Loan Parameters
        </CardTitle>
        <CardDescription>
          Enter your loan details to generate a repayment schedule.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="loanAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Amount</FormLabel>
                    <FormControl>
                      <FormattedInput 
                        placeholder="100,000" 
                        {...field} 
                        startAdornment="€"
                        className="font-mono"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="interestRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Interest Rate</FormLabel>
                      <FormControl>
                        <FormattedInput 
                          placeholder="3.5" 
                          {...field} 
                          endAdornment="%"
                          className="font-mono"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="repaymentRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Repayment Rate</FormLabel>
                      <FormControl>
                        <FormattedInput 
                          placeholder="2.0" 
                          {...field} 
                          endAdornment="%"
                          className="font-mono"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="oneTimePayment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Yearly Extra Payment</FormLabel>
                    <FormControl>
                      <FormattedInput 
                        placeholder="0" 
                        {...field} 
                        startAdornment="€"
                        className="font-mono"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button 
                type="submit" 
                className="w-full font-semibold shadow-lg shadow-primary/20" 
                disabled={isPending}
              >
                {isPending ? "Calculating..." : "Calculate Schedule"}
              </Button>
              <Button 
                type="button" 
                variant="outline"
                size="icon"
                onClick={() => {
                  form.reset();
                  onSubmit(form.getValues());
                }}
                title="Reset to defaults"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
