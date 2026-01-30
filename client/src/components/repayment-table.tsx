import { useState, useEffect } from "react";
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
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Settings2 } from "lucide-react";

type ColumnKey = "date" | "payment" | "interest" | "principal" | "remainingDebt";

const ALL_COLUMNS: { key: ColumnKey; label: string }[] = [
  { key: "date", label: "Date" },
  { key: "payment", label: "Payment" },
  { key: "interest", label: "Interest" },
  { key: "principal", label: "Principal" },
  { key: "remainingDebt", label: "Remaining Debt" },
];

const DESKTOP_DEFAULT: ColumnKey[] = ["date", "payment", "interest", "principal", "remainingDebt"];
const MOBILE_DEFAULT: ColumnKey[] = ["date", "principal", "remainingDebt"];

interface RepaymentTableProps {
  schedule: RepaymentScheduleItem[];
}

export function RepaymentTable({ schedule }: RepaymentTableProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<ColumnKey[]>(DESKTOP_DEFAULT);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setVisibleColumns(mobile ? MOBILE_DEFAULT : DESKTOP_DEFAULT);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const toggleColumn = (key: ColumnKey) => {
    setVisibleColumns((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const isColumnVisible = (key: ColumnKey) => visibleColumns.includes(key);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
    }).format(val);

  return (
    <Card className="overflow-hidden shadow-md border-border/50 h-full flex flex-col">
      <div className="p-6 border-b bg-muted/30 flex items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-lg">Amortization Schedule</h3>
          <p className="text-sm text-muted-foreground">Detailed breakdown of payments over time</p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" data-testid="button-column-settings">
              <Settings2 className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-48">
            <div className="space-y-2">
              <p className="text-sm font-medium mb-3">Visible Columns</p>
              {ALL_COLUMNS.map((col) => (
                <label
                  key={col.key}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Checkbox
                    checked={isColumnVisible(col.key)}
                    onCheckedChange={() => toggleColumn(col.key)}
                    data-testid={`checkbox-column-${col.key}`}
                  />
                  <span className="text-sm">{col.label}</span>
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex-1 overflow-auto custom-scrollbar">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0 z-10 backdrop-blur-md">
            <TableRow>
              {isColumnVisible("date") && <TableHead className="w-[100px]">Date</TableHead>}
              {isColumnVisible("payment") && <TableHead className="text-right">Payment</TableHead>}
              {isColumnVisible("interest") && <TableHead className="text-right">Interest</TableHead>}
              {isColumnVisible("principal") && <TableHead className="text-right">Principal</TableHead>}
              {isColumnVisible("remainingDebt") && <TableHead className="text-right">Remaining Debt</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {schedule.map((item, index) => (
              <TableRow key={index} className="hover:bg-muted/30 transition-colors">
                {isColumnVisible("date") && (
                  <TableCell className="font-medium font-mono text-xs text-muted-foreground">
                    {format(new Date(item.date), "MMM yyyy")}
                  </TableCell>
                )}
                {isColumnVisible("payment") && (
                  <TableCell className="text-right font-mono text-sm">
                    {formatCurrency(item.payment)}
                    {item.oneTimePayment && item.oneTimePayment > 0 && (
                      <span className="block text-[10px] text-emerald-600 font-bold">
                        + {formatCurrency(item.oneTimePayment)} (Extra)
                      </span>
                    )}
                  </TableCell>
                )}
                {isColumnVisible("interest") && (
                  <TableCell className="text-right font-mono text-sm text-red-600/80">
                    {formatCurrency(item.interest)}
                  </TableCell>
                )}
                {isColumnVisible("principal") && (
                  <TableCell className="text-right font-mono text-sm text-emerald-600/80">
                    {formatCurrency(item.principal)}
                  </TableCell>
                )}
                {isColumnVisible("remainingDebt") && (
                  <TableCell className="text-right font-mono text-sm font-semibold text-foreground/80">
                    {formatCurrency(item.remainingDebt)}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
