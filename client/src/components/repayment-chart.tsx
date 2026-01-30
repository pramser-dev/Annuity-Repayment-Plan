import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { RepaymentScheduleItem } from "@/hooks/use-calculations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface RepaymentChartProps {
  data: RepaymentScheduleItem[];
}

export function RepaymentChart({ data }: RepaymentChartProps) {
  // Downsample data for chart clarity if too many points
  const chartData = data.length > 50 
    ? data.filter((_, i) => i % Math.ceil(data.length / 50) === 0) 
    : data;

  return (
    <Card className="shadow-md border-border/50 bg-white/50 backdrop-blur-sm h-full">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground/80">Loan Amortization Curve</CardTitle>
      </CardHeader>
      <CardContent className="h-[300px] w-full pt-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorDebt" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(val) => format(new Date(val), "yyyy")}
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              minTickGap={30}
            />
            <YAxis
              tickFormatter={(value) =>
                new Intl.NumberFormat("en-IE", {
                  style: "currency",
                  currency: "EUR",
                  notation: "compact",
                  maximumFractionDigits: 0,
                }).format(value)
              }
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border bg-background p-3 shadow-lg text-sm">
                      <p className="font-semibold mb-1">
                        {format(new Date(label), "MMM yyyy")}
                      </p>
                      <div className="flex flex-col gap-1 text-xs">
                        <span className="text-primary font-medium">
                          Remaining: {new Intl.NumberFormat("en-IE", {
                            style: "currency",
                            currency: "EUR",
                          }).format(payload[0].value as number)}
                        </span>
                        <span className="text-muted-foreground">
                          Principal: {new Intl.NumberFormat("en-IE", {
                            style: "currency",
                            currency: "EUR",
                          }).format(payload[0].payload.principal)}
                        </span>
                        <span className="text-muted-foreground">
                          Interest: {new Intl.NumberFormat("en-IE", {
                            style: "currency",
                            currency: "EUR",
                          }).format(payload[0].payload.interest)}
                        </span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="remainingDebt"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorDebt)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
