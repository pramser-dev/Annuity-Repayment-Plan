import { CalculationResult } from "@/hooks/use-calculations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, Calendar, PiggyBank, Wallet } from "lucide-react";

interface ResultsSummaryProps {
  result: CalculationResult;
  layout?: "row" | "grid";
}

export function ResultsSummary({ result, layout = "row" }: ResultsSummaryProps) {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(val);

  const durationYears = Math.floor(result.months / 12);
  const durationMonths = result.months % 12;

  const cards = [
    {
      title: "Total Interest",
      value: formatCurrency(result.totalInterest),
      icon: ArrowUpRight,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
      desc: "Total cost of the loan",
    },
    {
      title: "Total Paid",
      value: formatCurrency(result.totalPayment),
      icon: Wallet,
      color: "text-primary",
      bg: "bg-primary/10",
      desc: "Principal + Interest",
    },
    {
      title: "Loan Duration",
      value: `${durationYears}y ${durationMonths}m`,
      icon: Calendar,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
      desc: "Time to debt-free",
    },
    {
      title: "Final Payment",
      value: formatCurrency(result.schedule[result.schedule.length - 1].payment),
      icon: PiggyBank,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      desc: "Last installment amount",
    },
  ];

  const gridClass = layout === "grid" 
    ? "grid grid-cols-1 sm:grid-cols-2 gap-4" 
    : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4";

  return (
    <div className={gridClass}>
      {cards.map((card) => (
        <Card key={card.title} className="shadow-sm border-border/50 hover:shadow-md transition-shadow duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`p-2 rounded-full ${card.bg}`}>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display tracking-tight">{card.value}</div>
            <p className="text-xs text-muted-foreground mt-1">{card.desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
