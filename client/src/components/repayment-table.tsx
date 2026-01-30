import { RepaymentScheduleItem } from "@/hooks/use-calculations";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";

interface RepaymentTableProps {
  schedule: RepaymentScheduleItem[];
}

export function RepaymentTable({ schedule }: RepaymentTableProps) {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
    }).format(val);

  return (
    <Card className="overflow-hidden shadow-md border-border/50 h-full flex flex-col">
      <div className="p-6 border-b bg-muted/30">
        <h3 className="font-semibold text-lg">Amortization Schedule</h3>
        <p className="text-sm text-muted-foreground">Detailed breakdown of payments over time</p>
      </div>
      <div className="flex-1 overflow-auto custom-scrollbar">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0 z-10 backdrop-blur-md">
            <TableRow>
              <TableHead className="w-[100px]">Date</TableHead>
              <TableHead className="text-right">Payment</TableHead>
              <TableHead className="text-right">Interest</TableHead>
              <TableHead className="text-right">Principal</TableHead>
              <TableHead className="text-right">Remaining Debt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schedule.map((item, index) => (
              <TableRow key={index} className="hover:bg-muted/30 transition-colors">
                <TableCell className="font-medium font-mono text-xs text-muted-foreground">
                  {format(new Date(item.date), "MMM yyyy")}
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  {formatCurrency(item.payment)}
                  {item.oneTimePayment && item.oneTimePayment > 0 && (
                    <span className="block text-[10px] text-emerald-600 font-bold">
                      + {formatCurrency(item.oneTimePayment)} (Extra)
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-red-600/80">
                  {formatCurrency(item.interest)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-emerald-600/80">
                  {formatCurrency(item.principal)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-semibold text-foreground/80">
                  {formatCurrency(item.remainingDebt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
