import { projects } from "@/data/projects";
import { machines } from "@/data/machines";
import { welders } from "@/data/welders";
import { weldingHistory } from "@/data/weldingHistory";
import { certificates } from "@/data/certificates";
import { trainingCourses } from "@/data/trainings";
import { mapPoints } from "@/data/mapPoints";
import { maintenanceEvents } from "@/data/maintenance";
import { spareParts } from "@/data/spareParts";

type Row = Record<string, unknown>;
type Filter = { op: string; key: string; value: unknown; extra?: unknown };

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const now = new Date().toISOString();
const journalRows: Row[] = weldingHistory.map((w, index) => {
  const failed = index % 9 === 0;
  const project = projects.find((item) => item.name === w.project) ?? projects[index % projects.length];
  const machine = machines.find((item) => item.code === w.machine);
  const welder = welders.find((person) => person.name === w.welderName);
  return {
    ...w, id: w.id, du_an_id: project.id, du_an: project.name, ma_du_an: project.maDuAn ?? project.id,
    ngay_thuc_hien: w.date, nam_thuc_hien: Number(w.date.slice(0, 4)), ma_lich_su: w.weldingId, ten_tho_han: w.welderName,
    tho_han_id: welder?.id ?? "", ma_nhan_su: welder?.weldingId ?? "",
    ma_may: w.machine, so_hieu_may: w.machine, may_id: machine?.id ?? "", ten_may: machine?.name ?? w.machine,
    cong_nghe_han: w.method, loai_moi_han: w.weldType, ket_qua_moi_han: w.result,
    tinh_trang_thi_nghiem: w.result, so_luong_thuc_hien: 1,
    so_luong_loi: failed ? 1 : 0, nguyen_nhan_loi: failed ? "Mock test failure" : null,
    ma_khuyet_tat: failed ? "MOCK-01" : null, moi_han_lien_ket: [], created_at: now,
  };
});
const yearlyProjectRows = projects.map((p) => {
  const rows = journalRows.filter((row) => row.du_an_id === p.id);
  return { du_an_id: p.id, ma_du_an: p.maDuAn ?? p.id, du_an: p.name, nam: 2026, tong_moi_han: rows.length, tong_loi: rows.filter((row) => Number(row.so_luong_loi) > 0).length };
});

const store = new Map<string, Row[]>([
  ["du_an", projects.map((p) => ({ ...p, du_an: p.name, ma_du_an: p.maDuAn ?? p.id, nguoi_phu_trach: p.manager, created_at: now, updated_at: now, tien_do_ly_thuyet: p.theoreticalProgress ?? [] }))],
  ["thiet_bi", machines.map((m) => ({ ...m, ma_may: m.code, ten_may: m.name, loai_may: m.type, ten_du_an: m.currentProject, thong_so: m.specs ?? {} }))],
  ["nhan_su", welders.map((w) => ({ ...w, employee_id: w.weldingId, ho_ten: w.name, ma_tho_han: w.weldingId, to_han: w.weldingTeam, cap_bac: w.rank, trang_thai: w.status }))],
  ["lich_su_moi_han", journalRows],
  ["bao_cao_moi_han_theo_du_an", journalRows],
  ["nhat_ky_han_chat_luong", journalRows],
  ["tong_moi_han_nam_du_an", yearlyProjectRows],
  ["tong_moi_han_nam", [{ nam: 2026, tong_moi_han: journalRows.length, san_xuat: journalRows.length }]],
  ["chung_chi", certificates.map((c) => ({ ...c, ten_chung_chi: c.title, ten_nhan_su: c.holder, ngay_cap: c.issuedAt, ngay_het_han: c.expiresAt }))],
  ["dao_tao", trainingCourses.map((c) => ({ ...c, ten_khoa_hoc: c.title, ngay: c.date }))],
  ["toa_do", mapPoints.map((p) => ({ ...p, ma_diem: p.code, kinh_do: p.longitude, vi_do: p.latitude, ly_trinh: p.chainage, du_an_id: p.projectId }))],
  ["bao_cao_moi_han_gps", mapPoints.map((p, index) => ({ ...p, ma_diem: p.code, kinh_do: p.longitude, vi_do: p.latitude, ly_trinh: p.chainage, thu_tu: p.order ?? index, du_an_id: p.projectId }))],
  ["lich_su_bao_tri_may", maintenanceEvents.map((e) => ({ ...e, ma_may: e.machine, ten_may: e.machine, ngay: e.date }))],
  ["phu_tung", spareParts.map((p) => ({ ...p, ma_phu_tung: p.code, ten_phu_tung: p.name, so_luong_ton: p.stockQty }))],
]);
const files = new Map<string, unknown>();

function rowsFor(table: string): Row[] {
  if (typeof window !== "undefined") {
    try {
      const saved = window.localStorage.getItem(`tp-mock:${table}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) store.set(table, parsed as Row[]);
      }
    } catch { /* Local storage is optional. */ }
  }
  if (!store.has(table)) store.set(table, []);
  return store.get(table)!;
}

function persist(table: string, rows: Row[]) {
  store.set(table, rows);
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(`tp-mock:${table}`, JSON.stringify(rows)); } catch { /* Optional. */ }
  }
}

function matches(row: Row, filter: Filter): boolean {
  const value = row[filter.key];
  switch (filter.op) {
    case "eq": return value === filter.value || String(value) === String(filter.value);
    case "neq": return value !== filter.value && String(value) !== String(filter.value);
    case "in": return Array.isArray(filter.value) && filter.value.some((x) => String(x) === String(value));
    case "is": return filter.value === null ? value == null : value === filter.value;
    case "gt": return Number(value) > Number(filter.value);
    case "gte": return String(value) >= String(filter.value);
    case "lt": return Number(value) < Number(filter.value);
    case "lte": return String(value) <= String(filter.value);
    case "ilike": case "like": return String(value ?? "").toLowerCase().includes(String(filter.value).replaceAll("%", "").toLowerCase());
    case "not-is": return filter.value === "null" ? value != null : value !== filter.value;
    default: return true;
  }
}

function query(table: string) {
  const state: { op: string; filters: Filter[]; orders: { key: string; ascending: boolean }[]; take?: number; start?: number; values: Row[]; single: boolean; count: boolean; executed?: unknown } = {
    op: "select", filters: [], orders: [], values: [], single: false, count: false,
  };
  const run = () => {
    if (state.executed) return state.executed;
    let rows = rowsFor(table);
    if (state.op === "insert" || state.op === "upsert") {
      const incoming = state.values.map((v) => ({ id: v.id ?? `mock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, created_at: now, ...clone(v) }));
      rows = state.op === "upsert" ? [...rows.filter((row) => !incoming.some((item) => item.id === row.id)), ...incoming] : [...rows, ...incoming];
      persist(table, rows);
      rows = incoming;
    } else if (state.op === "update") {
      const updated: Row[] = [];
      rows = rows.map((row) => {
        if (!state.filters.every((filter) => matches(row, filter))) return row;
        const next = { ...row, ...clone(state.values[0] ?? {}), updated_at: new Date().toISOString() };
        updated.push(next);
        return next;
      });
      persist(table, rows);
      rows = updated;
    } else if (state.op === "delete") {
      const removed = rows.filter((row) => state.filters.every((filter) => matches(row, filter)));
      rows = rows.filter((row) => !state.filters.every((filter) => matches(row, filter)));
      persist(table, rows);
      rows = removed;
    } else {
      rows = rows.filter((row) => state.filters.every((filter) => matches(row, filter)));
    }
    for (const order of state.orders.slice().reverse()) {
      rows = rows.slice().sort((a, b) => {
        const av = a[order.key]; const bv = b[order.key];
        const cmp = av == null ? (bv == null ? 0 : -1) : bv == null ? 1 : String(av).localeCompare(String(bv), undefined, { numeric: true });
        return order.ascending ? cmp : -cmp;
      });
    }
    const count = rows.length;
    if (state.start !== undefined || state.take !== undefined) rows = rows.slice(state.start ?? 0, (state.start ?? 0) + (state.take ?? count));
    const data = state.single ? (rows[0] ?? null) : rows;
    state.executed = { data, error: null, count: state.count ? count : null, status: 200, statusText: "OK" };
    return state.executed;
  };
  const target: Record<string, unknown> = {};
  const proxy = new Proxy(target, {
    get(_target, prop) {
      if (prop === "then") return (resolve: (x: unknown) => unknown, reject: (e: unknown) => unknown) => Promise.resolve().then(run).then(resolve, reject);
      if (prop === "catch") return (reject: (e: unknown) => unknown) => Promise.resolve().then(run).catch(reject);
      if (prop === "finally") return (fn: () => void) => Promise.resolve().then(run).finally(fn);
      if (prop === "select") return (_columns?: string, options?: { count?: string }) => { state.count = Boolean(options?.count); return proxy; };
      if (prop === "insert" || prop === "upsert") return (values: Row | Row[]) => { state.op = prop; state.values = (Array.isArray(values) ? values : [values]); state.executed = undefined; return proxy; };
      if (prop === "update") return (values: Row) => { state.op = "update"; state.values = [values]; state.executed = undefined; return proxy; };
      if (prop === "delete") return () => { state.op = "delete"; state.executed = undefined; return proxy; };
      if (prop === "single" || prop === "maybeSingle") return () => { state.single = true; return proxy; };
      if (prop === "order") return (key: string, opts?: { ascending?: boolean }) => { state.orders.push({ key, ascending: opts?.ascending !== false }); return proxy; };
      if (prop === "limit") return (count: number) => { state.take = count; return proxy; };
      if (prop === "range") return (from: number, to: number) => { state.start = from; state.take = to - from + 1; return proxy; };
      if (prop === "eq" || prop === "neq" || prop === "in" || prop === "is" || prop === "gt" || prop === "gte" || prop === "lt" || prop === "lte" || prop === "ilike" || prop === "like") return (key: string, value: unknown) => { state.filters.push({ op: String(prop), key, value }); return proxy; };
      if (prop === "not") return (key: string, op: string, value: unknown) => { state.filters.push({ op: `not-${op}`, key, value }); return proxy; };
      if (prop === "match") return (values: Row) => { Object.entries(values).forEach(([key, value]) => state.filters.push({ op: "eq", key, value })); return proxy; };
      if (prop === "or" || prop === "filter" || prop === "contains" || prop === "overlaps") return () => proxy;
      return undefined;
    },
  });
  return proxy;
}

export function createMockSupabaseClient() {
  const auth = {
    getUser: async () => ({ data: { user: null }, error: null }),
    getSession: async () => ({ data: { session: null }, error: null }),
    signOut: async () => ({ error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
  };
  const storageBucket = (bucket: string) => ({
    upload: async (path: string, body: unknown) => { files.set(`${bucket}/${path}`, body); return { data: { path }, error: null }; },
    remove: async (paths: string[]) => { paths.forEach((path) => files.delete(`${bucket}/${path}`)); return { data: paths.map((name) => ({ name })), error: null }; },
    download: async (path: string) => ({ data: files.get(`${bucket}/${path}`) ?? null, error: null }),
    list: async () => ({ data: [], error: null }),
    getPublicUrl: (path: string) => ({ data: { publicUrl: `mock://${bucket}/${path}` } }),
    createSignedUrl: async (path: string) => ({ data: { signedUrl: `mock://${bucket}/${path}` }, error: null }),
    createSignedUploadUrl: async (path: string) => ({ data: { signedUrl: `mock://${bucket}/${path}`, token: "mock" }, error: null }),
  });
  const client = {
    from: (table: string) => query(table),
    rpc: async () => ({ data: null, error: null }),
    auth,
    storage: {
      from: (bucket: string) => storageBucket(bucket),
      getBucket: async (id: string) => ({ data: { id, name: id }, error: null }),
      createBucket: async (id: string) => ({ data: { id, name: id }, error: null }),
      listBuckets: async () => ({ data: [], error: null }),
    },
  };
  return client;
}
