import { REVIEW_PHRASES } from "./phrases.review";
import { EN_CHECKLIST_PHRASES } from "./phrases.enChecklist";

/** Only Vietnamese-formatted display quantities, never IDs, dates or inputs. */
export function reviewNumber(value: string): string {
  // A locale-aware component may already have formatted the counter in EN
  // while the surrounding source label remains Vietnamese.
  if (/^-?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(value)) return value;
  if (!value.includes(",") && !/^-?\d{1,3}(?:\.\d{3})+$/.test(value)) return value;
  return value.replace(/[.,]/g, (separator) => separator === "." ? "," : ".");
}

const units = (n: string, one: string, many: string) =>
  `${reviewNumber(n)} ${n === "1" || reviewNumber(n) === "1" ? one : many}`;

type Rule = [RegExp, (...values: string[]) => string];
const rules: Rule[] = [
  [/^Chỉ mối hàn sản xuất \(đã lọc (\d+) dự án\)$/, (n) => `Production welds only (${n} ${n === "1" ? "project" : "projects"} selected)`],
  [/^TB ([\d.,]+)\/(?:day|ngày)$/, (n) => `Avg. ${reviewNumber(n)} per day`],
  [/^Đã chọn \(([\d.]+)\)$/, (n) => `Selected (${reviewNumber(n)})`],
  [/^([\d.]+) mối đã chọn$/, (n) => `${reviewNumber(n)} welds selected`],
  [/^Phát phiếu yêu cầu mới \(([\d.]+) mối\)$/, (n) => `Issue new request (${reviewNumber(n)} welds)`],
  [/^In hàng loạt \(([\d.]+) phiếu\)$/, (n) => `Print in bulk (${reviewNumber(n)} requests)`],
  [/^Đánh dấu đã ký \(([\d.]+)\)$/, (n) => `Mark as signed (${reviewNumber(n)})`],
  [/^([\d.]+) dòng\/(?:page|trang)$/, (n) => `${reviewNumber(n)} rows per page`],
  [/^Trang ([\d.]+) \/ ([\d.]+)$/, (a, b) => `Page ${reviewNumber(a)} of ${reviewNumber(b)}`],
  [/^Trang ([\d.]+) \/ ([\d.]+) · Show …$/, (a, b) => `Page ${reviewNumber(a)} of ${reviewNumber(b)} · Showing …`],
  [/^([\d.]+) dòng có mối hàn$/, (n) => `${reviewNumber(n)} rows containing welds`],
  [/^Đang hiển thị ([\d.]+)\/([\d.]+) (?:items|hạng mục)$/, (a, b) => `Showing ${reviewNumber(a)} of ${reviewNumber(b)} items`],
  [/^Chưa chọn kho: ([\d.]+) bộ$/, (n) => `No warehouse selected: ${reviewNumber(n)} units`],
  [/^Còn ([\d.]+) bộ chưa chọn kho lưu trữ\.$/, (n) => `${reviewNumber(n)} units have no assigned warehouse.`],
  [/^Còn ([\d.]+) units have no assigned warehouse\.$/, (n) => `${reviewNumber(n)} units have no assigned warehouse.`],
  // EN-119 / EN-179
  [/^Đang gán vượt ([\d.]+) bộ; cần kiểm tra lại phân công dự án$/, (n) =>
    `Allocated ${units(n, "unit", "units")} over capacity. Review the project assignments.`],
  [/^đang gán vượt ([\d.]+) bộ\.$/, (n) => `${units(n, "unit is", "units are")} allocated over capacity.`],
  [/^([\d.]+) lần cấp$/, (n) => `${reviewNumber(n)} supply entries`],
  [/^([\d.]+) hợp đồng mẫu$/, (n) => `${reviewNumber(n)} sample contracts`],
  [/^Đã thanh toán ([\d.,]+)%$/, (n) => `${reviewNumber(n)}% paid`],
  [/^(\d+)\/(\d+) gói đạt mốc$/, (a, b) => `${a}/${b} packages reached the milestone`],
  [/^(\d+)\/(\d+) hợp đồng chốt$/, (a, b) => `${a}/${b} contracts finalized`],
  [/^tổng đã đổ ([\d.,]+) L$/, (n) => `total supplied: ${reviewNumber(n)} L`],
  [/^TỔNG ĐÃ ĐỔ ([\d.,]+) L$/, (n) => `TOTAL FUEL ADDED ${reviewNumber(n)} L`],
  [/^Bánh (\d+)$/, (n) => `Wheel ${n}`],
  [/^Người kiểm tra nhóm ([A-E])$/, (group) => `Group ${group} inspector`],
  [/^Thời tiết buổi (sáng|chiều|tối)$/, (period) => `${{ sáng: "Morning", chiều: "Afternoon", tối: "Evening" }[period]} weather`],
  [/^Chọn thời tiết buổi (sáng|chiều|tối)$/, (period) => `Select ${{ sáng: "morning", chiều: "afternoon", tối: "evening" }[period]} weather`],
  [/^Chi tiết (sáng|chiều|tối) \/ nhiệt độ \(°C\)$/, (period) => `${{ sáng: "Morning", chiều: "Afternoon", tối: "Evening" }[period]} details / temperature (°C)`],
  [/^HLV:\s*(.*)$/, (name) => `Trainer:${name ? ` ${name}` : ""}`],
  [/^Số lượng tại (.+)$/, (place) => `Quantity at ${EN_CHECKLIST_PHRASES[place] ?? REVIEW_PHRASES[place] ?? place}`],
  [/^(\d+) documents$/, (n) => `${n} ${n === "1" ? "document" : "documents"}`],
  [/^Date (\d{1,2}) month (\d{1,2}) years (\d{4})$/, (day, month, year) =>
    new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })],
  [/^Ngày (\d{1,2}) tháng (\d{1,2}) năm (\d{4})$/, (day, month, year) =>
    new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })],

  // —— EN checklist dynamic patterns ——
  [/^Fault (\d+)$/, (n) => `Failed welds: ${reviewNumber(n)}`],
  [/^([\d.,]+) mối đã thí nghiệm$/, (n) => `${reviewNumber(n)} tested welds`],
  [/^In tổng hợp \(([\d.]+)\)$/, (n) => `Print maintenance summary (${reviewNumber(n)})`],
  [/^(Shared catalogues|Shared catalogs|Seed accounts|Maintenance history|Trained staff)(\d+)$/, (label, n) =>
    `${label === "Shared catalogues" ? "Shared catalogs" : label} (${reviewNumber(n)})`],
  [/^cần (\d+) days$/, (n) => `${n} days needed`],
  [/^Location: Kho (.+): ([\d.]+) bộ$/, (name, n) => `Location: Warehouse ${name} — ${units(n, "unit", "units")}`],
  [/^Location: Dự án (.+): ([\d.]+) bộ$/, (name, n) => `Location: Project ${name} — ${units(n, "unit", "units")}`],
  [/^Dự án không còn tồn tại \(([^)]+)\): ([\d.]+) bộ$/, (id, n) =>
    `Project no longer exists (${id}) — ${units(n, "unit", "units")}`],
  [/^Phân công ([\d.]+) bộ còn tham chiếu dự án không còn tồn tại \(([^)]+)\)\.$/, (n, id) =>
    `An assignment of ${units(n, "unit", "units")} still references a project that no longer exists (${id}).`],
  [/^Giới hạn: ≥\s*([-\d.,]+)\s*;\s*≤\s*([-\d.,]+)\s*mm$/, (lo, hi) =>
    `Limits: ≥ ${lo.replace("-", "−")} mm and ≤ ${reviewNumber(hi)} mm`],
  [/^Phiên bản ([\d.]+) · Đang áp dụng$/, (n) => `Version ${reviewNumber(n)} · In effect`],
  [/^Xử lý ([\d.]+) điểm$/, (n) => `Process ${reviewNumber(n)} points`],
  [/^Photo of bảo trì ([\d.]+)$/, (n) => `Maintenance photo ${reviewNumber(n)}`],
  [/^Staff with (.+) trong mục đào tạo máy ·$/, (code) => `Staff trained to operate ${code} ·`],
  [/^([\d.]+) trang$/, (n) => `${reviewNumber(n)} ${n === "1" ? "page" : "pages"}`],
  [/^Simulation · đã đọc ([\d.,]+) KB$/, (n) => `Simulation · ${reviewNumber(n)} KB read`],
  [/^([\d.]+)\/([\d.]+) trường$/, (a, b) => `${reviewNumber(a)} of ${reviewNumber(b)} fields`],
  [/^Danh sách đã nhập \(([\d.]+)\)$/, (n) => `Recorded reports (${reviewNumber(n)})`],
  [/^In báo cáo \(([\d.]+)\)$/, (n) => `Print reports (${reviewNumber(n)})`],
  [/^Chờ duyệt hình học, trực quan \(([\d.]+)\)$/, (n) => `Awaiting geometry and visual approval (${reviewNumber(n)})`],
  [/^Chờ duyệt siêu âm \(([\d.]+)\)$/, (n) => `Awaiting ultrasonic approval (${reviewNumber(n)})`],
  [/^Hồ sơ nghiệm thu \(([\d.]+)\)$/, (n) => `Acceptance records (${reviewNumber(n)})`],
  [/^In hàng loạt phiếu \(([\d.]+)\)$/, (n) => `Print selected requests (${reviewNumber(n)})`],
  [/^Đã ký cả bộ \(([\d.]+)\)$/, (n) => `Mark selected document sets as signed (${reviewNumber(n)})`],
  [/^Chỉ hiện phiếu Pending \(([\d.]+)\)$/, (n) => `Show only pending requests (${reviewNumber(n)})`],
  [/^Pending hàng loạt \(([\d.]+)\)$/, (n) => `Mark selected requests as pending (${reviewNumber(n)})`],
  [/^In mẫu trống hàng loạt \(([\d.]+) requests\)$/, (n) => `Print blank forms for selected requests (${reviewNumber(n)})`],
  [/^([\d.,]+) mối sẵn sàng chưa có RFI\. Mở “Xem \/ In danh sách” để đối soát mã mối và KM, hoặc sang tab “Phát phiếu” để chọn mối\.$/, (n) =>
    `${reviewNumber(n)} welds are ready and have no RFI. Open View / Print list to verify weld IDs and chainage, or go to Issue request to select welds.`],
  [/^Đã tải ([\d.,]+) điểm GPS$/, (n) => `${reviewNumber(n)} GPS points loaded`],
  [/^Thanh LWR (.+)$/, (code) => `LWR rail section ${code}`],
  [/^Bo (.+)$/, (name) => `Remove ${name}`],
  [/^Delete thanh ngắn (.+)$/, (code) => `Delete short rail ${code}`],
  [/^Chọn FBW-(.+)$/, (id) => `Select FBW-${id}`],
  [/^Chọn nhật ký ngày (.+)$/, (date) => `Select diary for ${date}`],
  [/^Thiết bị tại (.+)$/, (name) => `Equipment at ${name}`],
  [/^Dự án (.+): ([\d.]+) bộ; Kho (.+): ([\d.]+) bộ; Đang gán vượt ([\d.]+) bộ; cần kiểm tra lại phân công dự án$/, (proj, pn, wh, wn, over) =>
    `Project ${proj}: ${units(pn, "unit", "units")}; Warehouse ${wh}: ${units(wn, "unit", "units")}; Allocated ${units(over, "unit", "units")} over capacity. Review the project assignments.`],
  [/^(mòn|wear) ([\d.,]+) mm$/, (_w, n) => `${reviewNumber(n)} mm wear`],
  [/^([\d.]+) kg\/m · mòn ([\d.,]+) mm$/, (kg, wear) => `${reviewNumber(kg)} kg/m · ${reviewNumber(wear)} mm wear`],
];

/** Return undefined when this review has no rule; existing translations follow. */
export function translateReview(core: string): string | undefined {
  const checklist = EN_CHECKLIST_PHRASES[core];
  if (checklist) return checklist;
  const exact = REVIEW_PHRASES[core];
  if (exact) return exact;
  const currency = core.match(/^([+-]?[\d.,]+) VNĐ$/);
  if (currency) return `VND ${reviewNumber(currency[1])}`;
  // Sample counts have rules as well, rather than only matching the screenshot.
  for (const [pattern, render] of rules) {
    const match = core.match(pattern);
    if (match) return render(...match.slice(1));
  }
  // Preserve decimal precision; don't guess whether plain "1.202" is an ID
  // or an English decimal. Locale-aware components format standalone numbers.
  const quantity = core.match(/^(-?[\d.]+(?:,\d+)?)\s*(%|h|L)$/);
  if (quantity && quantity[1].includes(",") && !/^-?\d+,\d{3}$/.test(quantity[1])) {
    return `${reviewNumber(quantity[1])}${quantity[2] === "%" ? "" : " "}${quantity[2]}`;
  }
  return undefined;
}
