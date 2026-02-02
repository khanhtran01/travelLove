
"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function SpendingChart({ data }: { data: any[] }) {
  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Biểu đồ chi tiêu (Theo tháng)</CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
        <div className="h-[300px] w-full">
            {data.length === 0 ? (
                 <div className="flex h-full items-center justify-center text-muted-foreground">Chưa có dữ liệu chi tiêu</div>
            ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis 
                            dataKey="month" 
                            tickLine={false} 
                            axisLine={false} 
                            tick={{ fontSize: 12, fill: "#888888" }} 
                            dy={10}
                        />
                        <YAxis 
                            tickLine={false} 
                            axisLine={false} 
                            tick={{ fontSize: 12, fill: "#888888" }} 
                            tickFormatter={(value) => `${value / 1000000}M`}
                        />
                        <Tooltip 
                            formatter={(value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)}
                            cursor={{ fill: "transparent" }}
                        />
                        <Bar dataKey="amount" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-primary" />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
      </CardContent>
    </Card>
  )
}
