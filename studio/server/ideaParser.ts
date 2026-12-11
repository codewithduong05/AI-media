import { IDEA_CATEGORIES, type IdeaCategory, type IdeaSource } from "./types.js";

export interface ParsedIdea {
  title: string;
  category: IdeaCategory;
  hook: string;
  centralQuestion: string;
  summary: string;
  targetRuntimeSec: number;
  remotionEasy: boolean;
  diagramPossible: boolean;
  evergreen: boolean;
  sources: IdeaSource[];
  verificationNotes: string;
  notes: string;
  warnings: string[];
}

function matchCategory(raw: string): IdeaCategory {
  const lower = raw.toLowerCase();
  for (const cat of IDEA_CATEGORIES) {
    if (lower.includes(cat.toLowerCase())) return cat;
  }
  if (/science|vật lý|hóa học|sinh học|vũ trụ/i.test(lower)) return "Khoa học";
  if (/nature|thiên nhiên|khí hậu|địa chất/i.test(lower)) return "Tự nhiên";
  if (/animal|động vật|sinh vật|cá|chim/i.test(lower)) return "Động vật";
  if (/history|lịch sử|cổ đại/i.test(lower)) return "Lịch sử";
  if (/tech|công nghệ|ai|phát minh|máy/i.test(lower)) return "Công nghệ";
  if (/psych|tâm lý|não|hành vi/i.test(lower)) return "Tâm lý";
  if (/geo|địa lý|quốc gia|biển|núi/i.test(lower)) return "Địa lý";
  return "Khác";
}

function parseBoolFlag(text: string): boolean | undefined {
  const t = text.trim().toLowerCase();
  if (/^(có|yes|true|được|phù hợp|1|✓)/.test(t)) return true;
  if (/^(không|no|false|0|chưa)/.test(t)) return false;
  return undefined;
}

export function parseIdeaMarkdown(input: string): ParsedIdea {
  const lines = input.replace(/\r\n/g, "\n").split("\n");
  const today = new Date().toISOString().slice(0, 10);

  let title = "";
  let categoryRaw = "";
  let hook = "";
  let centralQuestion = "";
  let summary = "";
  let targetRuntimeSec = 45;
  let remotionEasy = false;
  let diagramPossible = false;
  let evergreen = true;
  let verificationNotes = "";
  let notes = "";
  const sources: IdeaSource[] = [];
  const warnings: string[] = [];

  type Section = "none" | "hook" | "question" | "summary" | "sources" | "verify" | "notes";
  let currentSection: Section = "none";

  const appendToSection = (sec: Section, val: string) => {
    const clean = val.trim();
    if (!clean) return;
    if (sec === "hook") hook = hook ? `${hook}\n${clean}` : clean;
    else if (sec === "question") centralQuestion = centralQuestion ? `${centralQuestion} ${clean}` : clean;
    else if (sec === "summary") summary = summary ? `${summary}\n${clean}` : clean;
    else if (sec === "verify") verificationNotes = verificationNotes ? `${verificationNotes}\n${clean}` : clean;
    else if (sec === "notes") notes = notes ? `${notes}\n${clean}` : clean;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Extract URL if present in line
    const urlMatch = line.match(/https?:\/\/[^\s)>\]]+/i);
    if (urlMatch && (currentSection === "sources" || /nguồn|source|http/i.test(line))) {
      const url = urlMatch[0].replace(/[.,;]+$/, "");
      const claim = line
        .replace(/^[-*•\d.)]+\s*/, "")
        .replace(urlMatch[0], "")
        .replace(/\[([^\]]+)\]\(\s*\)/g, "$1")
        .replace(/[—\-:|()[\]]+\s*$/, "")
        .trim();
      sources.push({
        claim: claim || "Nguồn tham khảo từ bản nhập",
        url,
        accessedAt: today,
        verificationStatus: "unverified",
      });
      continue;
    }

    // Check heading or key-value pair: e.g. "## Hook", "**Tiêu đề:** ...", "- Danh mục: ..."
    const cleanHeader = line.replace(/^#{1,6}\s+/, "").replace(/^[-*•]\s+/, "").replace(/\*\*/g, "").trim();
    const kv = cleanHeader.match(/^([^:]{2,50}):\s*(.*)$/);

    if (kv) {
      const key = kv[1].trim().toLowerCase();
      const val = kv[2].trim();

      if (/^(tiêu đề|title|video title|chủ đề|topic)$/.test(key)) {
        if (val) title = val;
        currentSection = "none";
        continue;
      }
      if (/^(danh mục|category|chuyên mục|lĩnh vực)$/.test(key)) {
        categoryRaw = val;
        currentSection = "none";
        continue;
      }
      if (/^(hook|hook mở đầu|mở đầu)$/.test(key)) {
        if (val) hook = val;
        currentSection = "hook";
        continue;
      }
      if (/^(câu hỏi trung tâm|central question|câu hỏi)$/.test(key)) {
        if (val) centralQuestion = val;
        currentSection = "question";
        continue;
      }
      if (/^(tóm tắt|research summary|summary|nội dung|giải thích)$/.test(key)) {
        if (val) summary = val;
        currentSection = "summary";
        continue;
      }
      if (/^(thời lượng|target duration|duration|runtime|thời lượng mục tiêu)$/.test(key)) {
        const m = val.match(/(\d{2,3})/);
        if (m) targetRuntimeSec = Math.min(180, Math.max(20, Number(m[1])));
        currentSection = "none";
        continue;
      }
      if (/remotion/.test(key)) {
        const b = parseBoolFlag(val);
        if (b !== undefined) remotionEasy = b;
        currentSection = "none";
        continue;
      }
      if (/(sơ đồ|diagram|visual diagram)/.test(key)) {
        const b = parseBoolFlag(val);
        if (b !== undefined) diagramPossible = b;
        currentSection = "none";
        continue;
      }
      if (/(nguồn|sources|research sources|tài liệu)/.test(key)) {
        currentSection = "sources";
        continue;
      }
      if (/(xác minh|verification|kiểm chứng|cần kiểm tra)/.test(key)) {
        if (val) verificationNotes = val;
        currentSection = "verify";
        continue;
      }
      if (/(ghi chú|notes)/.test(key)) {
        if (val) notes = val;
        currentSection = "notes";
        continue;
      }
    }

    // Check section headings without colon (e.g. "## Research Sources", "# Vì sao biển mặn?")
    if (/^#{1,2}\s+/.test(line)) {
      const h = line.replace(/^#{1,6}\s+/, "").replace(/\*\*/g, "").trim();
      const hl = h.toLowerCase();
      if (/^(hook|mở đầu)/.test(hl)) { currentSection = "hook"; continue; }
      if (/^(câu hỏi|central question)/.test(hl)) { currentSection = "question"; continue; }
      if (/^(tóm tắt|research summary|summary)/.test(hl)) { currentSection = "summary"; continue; }
      if (/^(nguồn|sources|research sources)/.test(hl)) { currentSection = "sources"; continue; }
      if (/^(điểm cần xác minh|verification|kiểm chứng)/.test(hl)) { currentSection = "verify"; continue; }
      if (!title) { title = h; continue; }
    }

    if (currentSection !== "none") {
      appendToSection(currentSection, line.replace(/^[-*•]\s+/, ""));
    } else if (!title) {
      title = cleanHeader;
    } else if (!summary) {
      summary = cleanHeader;
    }
  }

  if (!title) warnings.push("Không tìm thấy tiêu đề rõ ràng; hãy kiểm tra lại ô Tiêu đề.");
  if (!hook) warnings.push("Chưa có Hook mở đầu.");
  if (!centralQuestion) warnings.push("Chưa có Câu hỏi trung tâm.");
  if (/remotion/i.test(input) && !remotionEasy) remotionEasy = /remotion.*(có|dễ|yes|true|phù hợp)/i.test(input);
  if (/sơ đồ|diagram/i.test(input) && !diagramPossible) diagramPossible = /(sơ đồ|diagram).*(có|được|yes|true|phù hợp)/i.test(input);

  return {
    title: title.slice(0, 180),
    category: matchCategory(categoryRaw || `${title} ${summary}`),
    hook: hook.slice(0, 600),
    centralQuestion: centralQuestion.slice(0, 1000),
    summary: summary.slice(0, 5000),
    targetRuntimeSec,
    remotionEasy,
    diagramPossible,
    evergreen,
    sources,
    verificationNotes: verificationNotes.slice(0, 6000),
    notes: notes.slice(0, 6000),
    warnings,
  };
}
