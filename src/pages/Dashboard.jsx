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
    "repeating-linear-gradient(-45deg, #789575 0px, #789575 4px, #E5E8CE 4px, #E5E8CE 10px)",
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
    <div className="space-y-6 bg-[#E5E8CE] text-[#141D13] antialiased">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-[#789575] text-[#141D13] p-6 sm:p-8 border-2 border-[#141D13]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5E8CE] text-[#141D13] border-2 border-[#141D13] px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                {displayName}
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-[#141D13] bg-[#E5E8CE] border-2 border-[#141D13] rounded-full px-3 py-1">
                {todayLabel}
              </span>
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141D13]">
                {t("dashboard")}
              </h1>
              <p className="text-[#141D13] text-base sm:text-lg font-semibold mt-1">
                {t("businessOverview")}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="rounded-2xl bg-[#E5E8CE] text-[#141D13] border-2 border-[#141D13] px-5 py-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#141D13]">
                Total Billed
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141D13] mt-0.5 tabular-nums">
                {formatINRCompact(totalBilled)}
              </p>
              <p className="text-xs font-bold text-[#141D13] mt-1">
                {invoices.length} {invoices.length === 1 ? "invoice" : "invoices"} total
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2.5">
              <Link
                to="/invoices/new"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5E8CE] text-[#141D13] px-5 py-2.5 font-extrabold text-sm border-2 border-[#141D13] hover:bg-[#141D13] hover:text-[#E5E8CE] transition-colors"
              >
                <Plus className="w-4 h-4" strokeWidth={2.75} />
                <span>{t("newInvoice")}</span>
              </Link>
              <Link
                to="/scan"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5E8CE] text-[#141D13] px-5 py-2.5 font-extrabold text-sm border-2 border-[#141D13] hover:bg-[#141D13] hover:text-[#E5E8CE] transition-colors"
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
        {/* Collected — Solid Forest Sage Card */}
        <div className="rounded-2xl bg-[#789575] text-[#141D13] p-6 border-2 border-[#141D13] flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-widest text-[#141D13]">
                {t("collected")}
              </p>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141D13] mt-2 tabular-nums">
                {formatINRCompact(collected)}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#E5E8CE] text-[#141D13] border-2 border-[#141D13] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" strokeWidth={2.5} />
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t-2 border-[#141D13]">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#141D13]">
              {paidInvoices.length} paid
            </span>
            <span className="text-xs font-extrabold bg-[#E5E8CE] text-[#141D13] border border-[#141D13] px-2.5 py-0.5 rounded-full tabular-nums">
              {collectionRate}%
            </span>
          </div>
        </div>

        {/* Pending — Pale Sage Ivory Card with Solid Border */}
        <div className="rounded-2xl bg-[#E5E8CE] text-[#141D13] p-6 border-2 border-[#141D13] flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-widest text-[#141D13]">
                {t("pending")}
              </p>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141D13] mt-2 tabular-nums">
                {formatINRCompact(pending)}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#789575] text-[#141D13] border-2 border-[#141D13] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" strokeWidth={2.5} />
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t-2 border-[#141D13]">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#141D13]">
              {sentInvoices.length} awaiting
            </span>
            <span className="text-xs font-extrabold bg-[#789575] text-[#141D13] border border-[#141D13] px-2.5 py-0.5 rounded-full tabular-nums">
              {totalBilled > 0 ? Math.round((pending / totalBilled) * 100) : 0}%
            </span>
          </div>
        </div>

        {/* Overdue — Pale Sage Ivory Card with Dashed Border & Striped Bar */}
        <div className="rounded-2xl bg-[#E5E8CE] text-[#141D13] border-2 border-dashed border-[#141D13] overflow-hidden flex flex-col justify-between">
          <div className="h-3 w-full border-b-2 border-[#141D13]" style={STRIPE_STYLE} />
          <div className="p-6 flex flex-col justify-between gap-5 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold uppercase tracking-widest text-[#141D13]">
                  {t("overdue")}
                </p>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141D13] mt-2 tabular-nums">
                  {formatINRCompact(overdue)}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-2xl border-2 border-[#141D13] bg-[#789575] text-[#141D13] flex items-center justify-center shrink-0">
                <AlertCircle className="w-6 h-6" strokeWidth={2.5} />
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t-2 border-dashed border-[#141D13]">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#141D13]">
                {overdueInvoices.length} past due
              </span>
              <span className="text-xs font-extrabold bg-[#789575] text-[#141D13] border border-[#141D13] px-2.5 py-0.5 rounded-full tabular-nums">
                {totalBilled > 0 ? Math.round(overduePct) : 0}%
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Breakdown & Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Payment Breakdown Visualizer */}
        <div className="lg:col-span-7 rounded-3xl bg-[#E5E8CE] border-2 border-[#141D13] p-6 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#141D13]">
                Payment Status
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#141D13] mt-1">
                Collection Overview
              </h2>
            </div>
            <div className="text-right">
              <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141D13] tabular-nums">
                {collectionRate}%
              </span>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#141D13]">
                {t("collected")}
              </p>
            </div>
          </div>

          {/* Stacked Bar */}
          <div className="space-y-3">
            <div className="w-full h-10 rounded-xl border-2 border-[#141D13] bg-[#E5E8CE] overflow-hidden flex">
              {totalBilled === 0 ? (
                <div className="w-full h-full" style={STRIPE_STYLE} />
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
                      className="h-full bg-[#E5E8CE] border-l-2 border-[#141D13] transition-all duration-500"
                      style={{ width: `${pendingOnTimePct}%` }}
                      title={`${t("pending")}: ${formatINRCompact(pendingOnTime)}`}
                    />
                  )}
                  {overduePct > 0 && (
                    <div
                      className="h-full border-l-2 border-[#141D13] transition-all duration-500"
                      style={{ ...STRIPE_STYLE, width: `${overduePct}%` }}
                      title={`${t("overdue")}: ${formatINRCompact(overdue)}`}
                    />
                  )}
                </>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="flex items-center gap-3 rounded-xl border-2 border-[#141D13] bg-[#E5E8CE] p-3">
                <span className="w-4 h-4 rounded bg-[#789575] border border-[#141D13] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#141D13]">
                    {t("collected")}
                  </p>
                  <p className="text-base font-extrabold text-[#141D13] truncate tabular-nums">
                    {formatINRCompact(collected)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border-2 border-[#141D13] bg-[#E5E8CE] p-3">
                <span className="w-4 h-4 rounded bg-[#E5E8CE] border-2 border-[#141D13] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#141D13]">
                    On-Time
                  </p>
                  <p className="text-base font-extrabold text-[#141D13] truncate tabular-nums">
                    {formatINRCompact(pendingOnTime)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border-2 border-[#141D13] bg-[#E5E8CE] p-3">
                <span
                  className="w-4 h-4 rounded border-2 border-[#141D13] shrink-0"
                  style={STRIPE_STYLE}
                />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#141D13]">
                    {t("overdue")}
                  </p>
                  <p className="text-base font-extrabold text-[#141D13] truncate tabular-nums">
                    {formatINRCompact(overdue)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-5 rounded-3xl bg-[#E5E8CE] border-2 border-[#141D13] p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#141D13]">
              Shortcuts
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#141D13] mt-1">
              {t("quickActions")}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/invoices/new"
              className="group rounded-2xl bg-[#789575] text-[#141D13] p-4 border-2 border-[#141D13] flex flex-col justify-between min-h-[118px] hover:bg-[#141D13] hover:text-[#E5E8CE] transition-colors"
            >
              <div className="flex items-center justify-between">
                <Plus className="w-7 h-7" strokeWidth={2.75} />
                <ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span className="font-extrabold text-sm sm:text-base tracking-tight">
                {t("newInvoice")}
              </span>
            </Link>

            <Link
              to="/scan"
              className="group rounded-2xl bg-[#E5E8CE] text-[#141D13] p-4 border-2 border-[#141D13] flex flex-col justify-between min-h-[118px] hover:bg-[#789575] transition-colors"
            >
              <div className="flex items-center justify-between">
                <Camera className="w-7 h-7" strokeWidth={2.5} />
                <ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span className="font-extrabold text-sm sm:text-base tracking-tight">
                {t("scanReceipt")}
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/clients"
              className="flex items-center justify-between rounded-xl border-2 border-[#141D13] bg-[#E5E8CE] px-4 py-3 text-[#141D13] hover:bg-[#789575] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                <span className="text-sm font-extrabold">{t("clients")}</span>
              </div>
              <span className="text-sm font-extrabold tabular-nums">{clients.length}</span>
            </Link>

            <Link
              to="/invoices"
              className="flex items-center justify-between rounded-xl border-2 border-[#141D13] bg-[#E5E8CE] px-4 py-3 text-[#141D13] hover:bg-[#789575] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                <span className="text-sm font-extrabold">{t("invoices")}</span>
              </div>
              <span className="text-sm font-extrabold tabular-nums">{invoices.length}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Invoices Table */}
      <section className="rounded-3xl border-2 border-[#141D13] bg-[#E5E8CE] overflow-hidden">
        <div className="bg-[#789575] text-[#141D13] px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#141D13]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E5E8CE] text-[#141D13] border-2 border-[#141D13] flex items-center justify-center">
              <Receipt className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#141D13]">
              {t("recentInvoices")}
            </h2>
            <span className="rounded-full bg-[#E5E8CE] text-[#141D13] border border-[#141D13] px-2.5 py-0.5 text-xs font-extrabold tabular-nums">
              {recentInvoices.length}
            </span>
          </div>

          <Link
            to="/invoices"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E5E8CE] text-[#141D13] px-4 py-2 text-xs font-extrabold uppercase tracking-wider border-2 border-[#141D13] hover:bg-[#141D13] hover:text-[#E5E8CE] transition-colors"
          >
            <span>{t("viewAll")}</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.75} />
          </Link>
        </div>

        {recentInvoices.length === 0 ? (
          <div className="px-6 py-12 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-[#141D13] flex items-center justify-center text-[#141D13]">
              <FileText className="w-8 h-8" strokeWidth={2.2} />
            </div>
            <p className="text-base font-extrabold text-[#141D13]">{t("noInvoices")}</p>
            <Link
              to="/invoices/new"
              className="inline-flex items-center gap-2 rounded-xl bg-[#789575] text-[#141D13] px-5 py-2.5 font-extrabold text-sm border-2 border-[#141D13] hover:bg-[#141D13] hover:text-[#E5E8CE] transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={2.75} />
              <span>{t("newInvoice")}</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y-2 divide-[#141D13]">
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
                  className="group flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-[#E5E8CE] text-[#141D13] hover:bg-[#789575] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#789575] text-[#141D13] border-2 border-[#141D13] group-hover:bg-[#E5E8CE] font-extrabold text-base flex items-center justify-center shrink-0 transition-colors">
                      {initial}
                    </div>
                    <div className="min-w-0">
                      <p className="font-extrabold text-base truncate text-[#141D13]">
                        {inv.clientName}
                      </p>
                      <div className="flex items-center gap-2 text-xs font-bold text-[#141D13]">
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
                      <p className="font-extrabold text-base sm:text-lg tabular-nums text-[#141D13]">
                        {formatINRCompact(inv.total)}
                      </p>
                      <span
                        className={`inline-block mt-0.5 text-[11px] px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider text-[#141D13] transition-colors ${
                          isPaid
                            ? "bg-[#789575] border-2 border-[#141D13] group-hover:bg-[#E5E8CE]"
                            : isOverdue
                            ? "bg-[#E5E8CE] border-2 border-dashed border-[#141D13]"
                            : "bg-[#E5E8CE] border-2 border-[#141D13]"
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
