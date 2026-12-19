import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Plus,
  Camera,
  FileText,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Users,
  Clock,
  Receipt,
} from "lucide-react";
import { formatINRCompact } from "../lib/currency";

const STRIPE_STYLE = {
  backgroundImage:
    "repeating-linear-gradient(-45deg, #789575 0px, #789575 3px, #E5E8CE 3px, #E5E8CE 9px)",
};

export default function Dashboard() {
  const { t } = useTranslation();
  const invoices = useQuery(api.invoices.list) || [];
  const clients = useQuery(api.clients.list) || [];
  const profile = useQuery(api.users.current);

  const now = Date.now();
  const paidInvoices = invoices.filter((i) => i.status === "paid");
  const sentInvoices = invoices.filter((i) => i.status === "sent");
  const overdueInvoices = sentInvoices.filter((i) => i.dueDate < now);
  const currentPendingInvoices = sentInvoices.filter((i) => i.dueDate >= now);

  const collected = paidInvoices.reduce((sum, i) => sum + i.total, 0);
  const pending = sentInvoices.reduce((sum, i) => sum + i.total, 0);
  const overdue = overdueInvoices.reduce((sum, i) => sum + i.total, 0);
  const pendingOnTime = currentPendingInvoices.reduce((sum, i) => sum + i.total, 0);
  const totalBilled = collected + pending;

  const collectionRate = totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 0;
  const collectedPct = totalBilled > 0 ? (collected / totalBilled) * 100 : 0;
  const pendingOnTimePct = totalBilled > 0 ? (pendingOnTime / totalBilled) * 100 : 0;
  const overduePct = totalBilled > 0 ? (overdue / totalBilled) * 100 : 0;

  const recentInvoices = [...invoices]
    .sort((a, b) => (b.issueDate || 0) - (a.issueDate || 0))
    .slice(0, 5);

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const displayName = profile?.businessName || profile?.ownerName || "BillBhasha";

  return (
    <div className="space-y-6 bg-[#E5E8CE] text-[#789575]">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-[#789575] text-[#E5E8CE] p-6 sm:p-8 border-2 border-[#789575]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5E8CE] text-[#789575] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                {displayName}
              </span>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#E5E8CE] border border-[#E5E8CE] rounded-full px-3 py-1">
                {todayLabel}
              </span>
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#E5E8CE]">
                {t("dashboard")}
              </h1>
              <p className="text-[#E5E8CE] text-base sm:text-lg font-medium mt-1">
                {t("businessOverview")}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-5">
            <div className="rounded-2xl border-2 border-[#E5E8CE] px-5 py-3.5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#E5E8CE]">
                Total Billed
              </p>
              <p className="text-3xl sm:text-4xl font-bold tracking-tight text-[#E5E8CE] mt-0.5 tabular-nums">
                {formatINRCompact(totalBilled)}
              </p>
              <p className="text-xs font-semibold text-[#E5E8CE] mt-1">
                {invoices.length} {invoices.length === 1 ? "invoice" : "invoices"} total
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2.5">
              <Link
                to="/invoices/new"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5E8CE] text-[#789575] px-5 py-2.5 font-bold text-sm border-2 border-[#E5E8CE] hover:bg-[#789575] hover:text-[#E5E8CE] transition-colors"
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                <span>{t("newInvoice")}</span>
              </Link>
              <Link
                to="/scan"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#789575] text-[#E5E8CE] px-5 py-2.5 font-bold text-sm border-2 border-[#E5E8CE] hover:bg-[#E5E8CE] hover:text-[#789575] transition-colors"
              >
                <Camera className="w-4 h-4" strokeWidth={2.5} />
                <span>{t("scanReceipt")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Primary KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Collected — Solid Sage Card */}
        <div className="rounded-2xl bg-[#789575] text-[#E5E8CE] p-6 border-2 border-[#789575] flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#E5E8CE]">
                {t("collected")}
              </p>
              <h3 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#E5E8CE] mt-2 tabular-nums">
                {formatINRCompact(collected)}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#E5E8CE] text-[#789575] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" strokeWidth={2.4} />
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#E5E8CE]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E5E8CE]">
              {paidInvoices.length} paid
            </span>
            <span className="text-xs font-bold bg-[#E5E8CE] text-[#789575] px-2.5 py-0.5 rounded-full tabular-nums">
              {collectionRate}%
            </span>
          </div>
        </div>

        {/* Pending — Ivory Card with Solid Border */}
        <div className="rounded-2xl bg-[#E5E8CE] text-[#789575] p-6 border-2 border-[#789575] flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#789575]">
                {t("pending")}
              </p>
              <h3 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#789575] mt-2 tabular-nums">
                {formatINRCompact(pending)}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#789575] text-[#E5E8CE] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" strokeWidth={2.4} />
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#789575]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#789575]">
              {sentInvoices.length} awaiting
            </span>
            <span className="text-xs font-bold border border-[#789575] text-[#789575] px-2.5 py-0.5 rounded-full tabular-nums">
              {totalBilled > 0 ? Math.round((pending / totalBilled) * 100) : 0}%
            </span>
          </div>
        </div>

        {/* Overdue — Ivory Card with Dashed Border & Striped Bar */}
        <div className="rounded-2xl bg-[#E5E8CE] text-[#789575] border-2 border-dashed border-[#789575] overflow-hidden flex flex-col justify-between">
          <div className="h-2.5 w-full border-b border-[#789575]" style={STRIPE_STYLE} />
          <div className="p-6 flex flex-col justify-between gap-5 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#789575]">
                  {t("overdue")}
                </p>
                <h3 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#789575] mt-2 tabular-nums">
                  {formatINRCompact(overdue)}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-2xl border-2 border-[#789575] bg-[#E5E8CE] text-[#789575] flex items-center justify-center shrink-0">
                <AlertCircle className="w-6 h-6" strokeWidth={2.4} />
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-dashed border-[#789575]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#789575]">
                {overdueInvoices.length} past due
              </span>
              <span className="text-xs font-bold bg-[#789575] text-[#E5E8CE] px-2.5 py-0.5 rounded-full tabular-nums">
                {totalBilled > 0 ? Math.round(overduePct) : 0}%
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Breakdown & Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Payment Breakdown Visualizer */}
        <div className="lg:col-span-7 rounded-3xl bg-[#E5E8CE] border-2 border-[#789575] p-6 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#789575]">
                Payment Status
              </p>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#789575] mt-1">
                Collection Overview
              </h2>
            </div>
            <div className="text-right">
              <span className="text-3xl sm:text-4xl font-bold tracking-tight text-[#789575] tabular-nums">
                {collectionRate}%
              </span>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#789575]">
                {t("collected")}
              </p>
            </div>
          </div>

          {/* Pure Two-Color Stacked Bar */}
          <div className="space-y-3">
            <div className="w-full h-9 rounded-xl border-2 border-[#789575] bg-[#E5E8CE] overflow-hidden flex">
              {totalBilled === 0 ? (
                <div
                  className="w-full h-full flex items-center justify-center text-xs font-bold uppercase tracking-widest text-[#789575]"
                  style={STRIPE_STYLE}
                />
              ) : (
                <>
                  {collectedPct > 0 && (
                    <div
                      className="h-full bg-[#789575] transition-all duration-500"
                      style={{ width: `${collectedPct}%` }}
                      title={`${t("collected")}: ${formatINRCompact(collected)}`}
                    />
                  )}
                  {pendingOnTimePct > 0 && (
                    <div
                      className="h-full bg-[#E5E8CE] border-l-2 border-[#789575] transition-all duration-500"
                      style={{ width: `${pendingOnTimePct}%` }}
                      title={`${t("pending")}: ${formatINRCompact(pendingOnTime)}`}
                    />
                  )}
                  {overduePct > 0 && (
                    <div
                      className="h-full border-l-2 border-[#789575] transition-all duration-500"
                      style={{ ...STRIPE_STYLE, width: `${overduePct}%` }}
                      title={`${t("overdue")}: ${formatINRCompact(overdue)}`}
                    />
                  )}
                </>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="flex items-center gap-3 rounded-xl border border-[#789575] p-3">
                <span className="w-4 h-4 rounded bg-[#789575] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#789575]">
                    {t("collected")}
                  </p>
                  <p className="text-sm font-bold text-[#789575] truncate tabular-nums">
                    {formatINRCompact(collected)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#789575] p-3">
                <span className="w-4 h-4 rounded bg-[#E5E8CE] border-2 border-[#789575] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#789575]">
                    On-Time
                  </p>
                  <p className="text-sm font-bold text-[#789575] truncate tabular-nums">
                    {formatINRCompact(pendingOnTime)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#789575] p-3">
                <span
                  className="w-4 h-4 rounded border border-[#789575] shrink-0"
                  style={STRIPE_STYLE}
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#789575]">
                    {t("overdue")}
                  </p>
                  <p className="text-sm font-bold text-[#789575] truncate tabular-nums">
                    {formatINRCompact(overdue)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-5 rounded-3xl bg-[#E5E8CE] border-2 border-[#789575] p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#789575]">
              Shortcuts
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#789575] mt-1">
              {t("quickActions")}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/invoices/new"
              className="group rounded-2xl bg-[#789575] text-[#E5E8CE] p-4 border-2 border-[#789575] flex flex-col justify-between min-h-[118px] hover:bg-[#E5E8CE] hover:text-[#789575] transition-colors"
            >
              <div className="flex items-center justify-between">
                <Plus className="w-7 h-7" strokeWidth={2.5} />
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span className="font-bold text-sm sm:text-base tracking-tight">
                {t("newInvoice")}
              </span>
            </Link>

            <Link
              to="/scan"
              className="group rounded-2xl bg-[#E5E8CE] text-[#789575] p-4 border-2 border-[#789575] flex flex-col justify-between min-h-[118px] hover:bg-[#789575] hover:text-[#E5E8CE] transition-colors"
            >
              <div className="flex items-center justify-between">
                <Camera className="w-7 h-7" strokeWidth={2.3} />
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span className="font-bold text-sm sm:text-base tracking-tight">
                {t("scanReceipt")}
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/clients"
              className="flex items-center justify-between rounded-xl border-2 border-[#789575] px-4 py-3 text-[#789575] hover:bg-[#789575] hover:text-[#E5E8CE] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 shrink-0" strokeWidth={2.3} />
                <span className="text-sm font-bold">{t("clients")}</span>
              </div>
              <span className="text-sm font-bold tabular-nums">{clients.length}</span>
            </Link>

            <Link
              to="/invoices"
              className="flex items-center justify-between rounded-xl border-2 border-[#789575] px-4 py-3 text-[#789575] hover:bg-[#789575] hover:text-[#E5E8CE] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 shrink-0" strokeWidth={2.3} />
                <span className="text-sm font-bold">{t("invoices")}</span>
              </div>
              <span className="text-sm font-bold tabular-nums">{invoices.length}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Invoices Table */}
      <section className="rounded-3xl border-2 border-[#789575] bg-[#E5E8CE] overflow-hidden">
        <div className="bg-[#789575] text-[#E5E8CE] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E5E8CE] text-[#789575] flex items-center justify-center">
              <Receipt className="w-5 h-5" strokeWidth={2.3} />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#E5E8CE]">
                {t("recentInvoices")}
              </h2>
            </div>
            <span className="rounded-full border border-[#E5E8CE] px-2.5 py-0.5 text-xs font-bold tabular-nums">
              {recentInvoices.length}
            </span>
          </div>

          <Link
            to="/invoices"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E5E8CE] text-[#789575] px-4 py-2 text-xs font-bold uppercase tracking-wider border-2 border-[#E5E8CE] hover:bg-[#789575] hover:text-[#E5E8CE] transition-colors"
          >
            <span>{t("viewAll")}</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.5} />
          </Link>
        </div>

        {recentInvoices.length === 0 ? (
          <div className="px-6 py-12 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-[#789575] flex items-center justify-center text-[#789575]">
              <FileText className="w-8 h-8" strokeWidth={2} />
            </div>
            <div>
              <p className="text-base font-bold text-[#789575]">{t("noInvoices")}</p>
            </div>
            <Link
              to="/invoices/new"
              className="inline-flex items-center gap-2 rounded-xl bg-[#789575] text-[#E5E8CE] px-5 py-2.5 font-bold text-sm border-2 border-[#789575] hover:bg-[#E5E8CE] hover:text-[#789575] transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              <span>{t("newInvoice")}</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#789575]">
            {recentInvoices.map((inv) => {
              const isPaid = inv.status === "paid";
              const isOverdue = !isPaid && inv.dueDate < now;
              const initial = (inv.clientName || "?").trim().charAt(0).toUpperCase();
              const formattedDate = inv.issueDate
                ? new Date(inv.issueDate).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                  })
                : "";

              return (
                <Link
                  key={inv._id}
                  to={`/invoices/${inv._id}`}
                  className="group flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-[#E5E8CE] text-[#789575] hover:bg-[#789575] hover:text-[#E5E8CE] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#789575] text-[#E5E8CE] group-hover:bg-[#E5E8CE] group-hover:text-[#789575] font-bold text-base flex items-center justify-center shrink-0 transition-colors">
                      {initial}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-base truncate">{inv.clientName}</p>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className="truncate">{inv.invoiceNumber}</span>
                        {formattedDate && (
                          <>
                            <span>•</span>
                            <span className="shrink-0">{formattedDate}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                    <div className="text-right">
                      <p className="font-bold text-base sm:text-lg tabular-nums">
                        {formatINRCompact(inv.total)}
                      </p>
                      <span
                        className={`inline-block mt-0.5 text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider transition-colors ${
                          isPaid
                            ? "bg-[#789575] text-[#E5E8CE] group-hover:bg-[#E5E8CE] group-hover:text-[#789575]"
                            : isOverdue
                            ? "bg-[#E5E8CE] text-[#789575] border-2 border-dashed border-[#789575] group-hover:bg-[#789575] group-hover:text-[#E5E8CE] group-hover:border-[#E5E8CE]"
                            : "bg-[#E5E8CE] text-[#789575] border border-[#789575] group-hover:bg-[#789575] group-hover:text-[#E5E8CE] group-hover:border-[#E5E8CE]"
                        }`}
                      >
                        {isPaid ? "Paid" : isOverdue ? "Overdue" : "Sent"}
                      </span>
                    </div>
                    <ArrowUpRight className="w-5 h-5 hidden sm:block transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
