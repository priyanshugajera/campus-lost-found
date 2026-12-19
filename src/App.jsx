import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Search, Plus, MapPin, CalendarDays, PackageSearch, ShieldCheck,
  Sparkles, ArrowUpRight, Trash2, X, LoaderCircle, Inbox, CheckCircle2,
  AlertCircle, GraduationCap, ChevronDown
} from "lucide-react";

// Set VITE_API_URL in Render to your separately deployed Express backend URL.
// Leave it empty for local development, where Vite proxies /api to localhost:5000.
const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const emptyForm = { itemName: "", description: "", location: "", date: new Date().toISOString().slice(0, 10), type: "LOST" };

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function App() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState("ALL");

  const notify = useCallback((message, kind = "success") => {
    setToast({ message, kind });
    window.setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchReports = useCallback(async (term = "") => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE_URL}/api/reports`, { params: { search: term } });
      setReports(data.reports || []);
    } catch (error) {
      notify(error.response?.data?.message || "Unable to load reports. Check your server and database.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  useEffect(() => {
    const timer = window.setTimeout(() => fetchReports(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search, fetchReports]);

  const visibleReports = useMemo(
    () => filter === "ALL" ? reports : reports.filter((report) => report.type === filter),
    [reports, filter]
  );

  const lostCount = reports.filter((item) => item.type === "LOST").length;
  const foundCount = reports.filter((item) => item.type === "FOUND").length;

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitReport(event) {
    event.preventDefault();
    if (!form.itemName.trim() || !form.description.trim() || !form.location.trim() || !form.date || !form.type) {
      notify("Please complete all required fields.", "error");
      return;
    }
    try {
      setSaving(true);
      const { data } = await axios.post(`${API_BASE_URL}/api/reports`, { ...form, type: form.type.toUpperCase() });
      notify(data.message || "Your report has been submitted.");
      setForm(emptyForm);
      setIsModalOpen(false);
      await fetchReports(search.trim());
    } catch (error) {
      notify(error.response?.data?.message || "Could not submit your report. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function deleteReport(id) {
    const confirmed = window.confirm("Remove this report? This action cannot be undone.");
    if (!confirmed) return;
    try {
      setDeletingId(id);
      const { data } = await axios.delete(`${API_BASE_URL}/api/reports/${id}`);
      notify(data.message || "Report removed.");
      setReports((current) => current.filter((item) => item._id !== id));
    } catch (error) {
      notify(error.response?.data?.message || "Unable to remove this report.", "error");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-3" aria-label="CampusFind home">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200"><PackageSearch size={21} /></div>
            <div>
              <div className="font-[Plus_Jakarta_Sans] text-lg font-extrabold tracking-tight text-slate-900">Campus<span className="text-indigo-600">Find</span></div>
              <div className="-mt-0.5 text-[10px] font-bold uppercase tracking-[0.19em] text-slate-400">Lost & Found Portal</div>
            </div>
          </a>
          <div className="hidden items-center gap-2 text-sm font-medium text-slate-500 sm:flex">
            <ShieldCheck size={17} className="text-emerald-500" /> A little help goes a long way
          </div>
          <button onClick={() => setIsModalOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200">
            <Plus size={17} /> <span className="hidden sm:inline">Create report</span><span className="sm:hidden">Report</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <section className="relative isolate overflow-hidden rounded-[28px] bg-[#171b3b] px-6 py-9 text-white shadow-soft sm:px-10 sm:py-12 lg:px-14">
          <div className="absolute -right-12 -top-24 -z-10 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
          <div className="absolute -bottom-36 right-1/3 -z-10 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100">
              <Sparkles size={14} /> Your campus community, connected
            </div>
            <h1 className="font-[Plus_Jakarta_Sans] text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">Lost something?<br /><span className="text-indigo-300">Found something?</span></h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-indigo-100/75 sm:text-base">One post can reunite someone with what matters. Browse campus reports or share an update with your college community.</p>
            <button onClick={() => setIsModalOpen(true)} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-indigo-700 transition hover:bg-indigo-50">
              Post a report <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="pointer-events-none absolute bottom-7 right-8 hidden h-40 w-40 items-center justify-center rounded-[32px] border border-white/10 bg-white/5 rotate-6 lg:flex">
            <div className="grid h-24 w-24 place-items-center rounded-[25px] bg-gradient-to-br from-indigo-400 to-violet-500 shadow-2xl"><PackageSearch size={48} /></div>
          </div>
        </section>

        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          <StatCard label="Community reports" value={reports.length} note="All active listings" icon={<PackageSearch size={19} />} tone="indigo" />
          <StatCard label="Items lost" value={lostCount} note="Waiting to be reunited" icon={<Search size={19} />} tone="amber" />
          <StatCard label="Items found" value={foundCount} note="Ready for their owners" icon={<CheckCircle2 size={19} />} tone="emerald" />
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-indigo-600">Community board</p>
              <h2 className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Recent reports</h2>
              <p className="mt-1 text-sm text-slate-500">Search the board to find an item reported on campus.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["ALL", "LOST", "FOUND"].map((value) => (
                <button key={value} onClick={() => setFilter(value)} className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${filter === value ? "bg-slate-900 text-white shadow-md" : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50"}`}>{value === "ALL" ? "All reports" : value}</button>
              ))}
            </div>
          </div>

          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-3 px-2">
              <Search size={19} className="shrink-0 text-slate-400" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by item name — e.g. black wallet, water bottle..." className="h-10 w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" aria-label="Search reports by item name" />
              {search && <button onClick={() => setSearch("")} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label="Clear search"><X size={17} /></button>}
            </div>
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />
            <div className="px-2 text-xs font-semibold text-slate-400">{visibleReports.length} {visibleReports.length === 1 ? "result" : "results"}</div>
          </div>

          {loading ? (
            <div className="grid min-h-48 place-items-center rounded-2xl border border-slate-200 bg-white"><div className="flex items-center gap-2 text-sm font-semibold text-slate-500"><LoaderCircle className="animate-spin" size={18} /> Loading reports...</div></div>
          ) : visibleReports.length === 0 ? (
            <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center">
              <div><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-500"><Inbox size={26} /></div><h3 className="mt-4 font-bold text-slate-800">No reports found</h3><p className="mt-1 max-w-sm text-sm text-slate-500">{search ? "Try another item name or clear your search." : "Be the first to post a lost or found item for your campus."}</p><button onClick={() => setIsModalOpen(true)} className="mt-4 text-sm font-extrabold text-indigo-600 hover:text-indigo-800">Create a report <span aria-hidden="true">→</span></button></div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visibleReports.map((report) => <ReportCard key={report._id} report={report} onDelete={deleteReport} deleting={deletingId === report._id} />)}
            </div>
          )}
        </section>
        <footer className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-center text-xs text-slate-400 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} CampusFind · Built for a more helpful campus.</p>
          <p className="flex items-center gap-1"><GraduationCap size={15} /> Look out for one another.</p>
        </footer>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setIsModalOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="form-title" className="max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-t-[26px] bg-white p-5 shadow-2xl sm:rounded-[26px] sm:p-7">
            <div className="mb-6 flex items-start justify-between">
              <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-indigo-600">Help the community</p><h2 id="form-title" className="mt-1 font-[Plus_Jakarta_Sans] text-2xl font-extrabold text-slate-900">Create a report</h2><p className="mt-1 text-sm text-slate-500">Add a few details so others can help.</p></div>
              <button onClick={() => setIsModalOpen(false)} disabled={saving} className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200" aria-label="Close form"><X size={19} /></button>
            </div>
            <form onSubmit={submitReport} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-extrabold text-slate-700">What are you reporting? <span className="text-rose-500">*</span></label>
                <div className="grid grid-cols-2 gap-2">
                  {["LOST", "FOUND"].map((type) => <button type="button" key={type} onClick={() => setForm((current) => ({ ...current, type }))} className={`rounded-xl border px-4 py-3 text-sm font-extrabold transition ${form.type === type ? (type === "LOST" ? "border-amber-300 bg-amber-50 text-amber-800 ring-2 ring-amber-100" : "border-emerald-300 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-100") : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}>{type === "LOST" ? "I lost an item" : "I found an item"}</button>)}
                </div>
              </div>
              <Field label="Item name" required><input autoFocus name="itemName" value={form.itemName} onChange={updateField} maxLength={80} placeholder="e.g. Blue Hydro Flask" required className={inputClass} /></Field>
              <Field label="Description" required><textarea name="description" value={form.description} onChange={updateField} maxLength={1000} rows={3} required placeholder="Colour, brand, identifying details..." className={`${inputClass} resize-y`} /></Field>
              <Field label="Location" required><div className="relative"><MapPin size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-400" /><input name="location" value={form.location} onChange={updateField} maxLength={120} required placeholder="e.g. Library, Block B, Cafeteria" className={`${inputClass} pl-10`} /></div></Field>
              <Field label="Date" required><div className="relative"><CalendarDays size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-400" /><input type="date" name="date" value={form.date} onChange={updateField} required max={new Date().toISOString().slice(0, 10)} className={`${inputClass} pl-10`} /></div></Field>
              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setIsModalOpen(false)} disabled={saving} className="rounded-xl px-5 py-3 text-sm font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{saving ? <><LoaderCircle size={17} className="animate-spin" /> Submitting...</> : <>Submit report <ArrowUpRight size={17} /></>}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div role="status" className={`fixed bottom-4 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${toast.kind === "error" ? "bg-rose-600" : "bg-slate-900"}`}>{toast.kind === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}<span className="flex-1">{toast.message}</span><button onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={16} /></button></div>}
    </div>
  );
}

const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100";

function Field({ label, required, children }) {
  return <div><label className="mb-2 block text-xs font-extrabold text-slate-700">{label} {required && <span className="text-rose-500">*</span>}</label>{children}</div>;
}

function StatCard({ label, value, note, icon, tone }) {
  const styles = {
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600"
  };
  return <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-500">{label}</p><div className={`grid h-9 w-9 place-items-center rounded-xl ${styles[tone]}`}>{icon}</div></div><div className="mt-3 flex items-end gap-2"><span className="font-[Plus_Jakarta_Sans] text-3xl font-extrabold tracking-tight text-slate-900">{value}</span><span className="pb-1 text-xs font-medium text-slate-400">{note}</span></div></div>;
}

function ReportCard({ report, onDelete, deleting }) {
  const isLost = report.type === "LOST";
  return <article className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-soft">
    <div className="flex items-start justify-between gap-3">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-extrabold tracking-[0.12em] ${isLost ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}><span className={`h-1.5 w-1.5 rounded-full ${isLost ? "bg-amber-500" : "bg-emerald-500"}`} />{report.type}</span>
      <button onClick={() => onDelete(report._id)} disabled={deleting} title="Delete report" aria-label={`Delete report for ${report.itemName}`} className="rounded-lg p-2 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50">{deleting ? <LoaderCircle size={17} className="animate-spin" /> : <Trash2 size={17} />}</button>
    </div>
    <h3 className="mt-4 break-words font-[Plus_Jakarta_Sans] text-lg font-extrabold text-slate-900">{report.itemName}</h3>
    <p className="mt-2 line-clamp-3 min-h-[60px] text-sm leading-5 text-slate-500">{report.description}</p>
    <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
      <div className="flex items-center gap-2"><MapPin size={15} className="shrink-0 text-indigo-500" /><span className="truncate">{report.location}</span></div>
      <div className="flex items-center gap-2"><CalendarDays size={15} className="shrink-0 text-indigo-500" />{formatDate(report.date)}</div>
    </div>
  </article>;
}

export default App;
