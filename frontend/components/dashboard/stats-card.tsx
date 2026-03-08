"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";

interface StatsCardProps {
  title: string;
  value: string;
  trend?: string;
}

export function StatsCard({ title, value, trend }: StatsCardProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
      <Card className="border-border bg-card">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{title}</p>
        <p className="mt-2 text-2xl font-black">{value}</p>
        {trend ? <p className="mt-1 text-xs text-success">{trend}</p> : null}
      </Card>
    </motion.div>
  );
}
