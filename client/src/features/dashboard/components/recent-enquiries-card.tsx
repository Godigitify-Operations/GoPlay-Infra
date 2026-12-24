import Link from "next/link";
import { HiOutlineArrowRight } from "react-icons/hi2";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { enquiryStatusTones } from "@/config/admin";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { StatusBadge } from "@/features/admin-shared/components/status-badge";
import type { RecentEnquiryItem } from "@/features/dashboard/types";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface RecentEnquiriesCardProps {
  items: RecentEnquiryItem[];
}

export function RecentEnquiriesCard({ items }: RecentEnquiriesCardProps) {
  const copy = adminCopy.dashboard.sections.recentEnquiries;

  return (
    <Card className="border-border/80 bg-card shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold">
            {copy.title}
          </CardTitle>
          <CardDescription>{copy.description}</CardDescription>
        </div>
        <Link
          href={routes.admin.enquiries}
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          <span>{copy.viewAll}</span>
          <HiOutlineArrowRight className="size-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="px-0 pt-2">
        {items.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-muted-foreground">
            {copy.empty}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">{copy.columns.enquiryNo}</TableHead>
                  <TableHead>{copy.columns.customer}</TableHead>
                  <TableHead>{copy.columns.sport}</TableHead>
                  <TableHead>{copy.columns.status}</TableHead>
                  <TableHead className="pr-6 text-right">
                    {copy.columns.date}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="pl-6 font-medium text-primary">
                      <Link
                        href={routes.admin.enquiryDetail(item.id)}
                        className="hover:underline"
                      >
                        {item.enquiryNo}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">
                          {item.contactName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {item.location}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.sport}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={
                          adminCopy.statuses.enquiry[item.status] ?? item.status
                        }
                        tone={enquiryStatusTones[item.status] ?? "neutral"}
                      />
                    </TableCell>
                    <TableCell className="pr-6 text-right text-muted-foreground">
                      {formatShortDate(item.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
