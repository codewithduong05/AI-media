import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

const server = new McpServer({
  name: "news-images",
  version: "1.0.0"
});

const HEADERS = {
  "User-Agent": "VietnamNewsImageResearch/1.0 (Node.js MCP)",
  "Accept": "application/json"
};

function clean(value = "") {
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

async function getJson(url) {
  const response = await fetch(url, {
    headers: HEADERS,
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${url.hostname}`);
  }

  return response.json();
}

function commonsCommercialStatus(license) {
  const value = license.toLowerCase();

  if (/by-nc|non-commercial|noncommercial/.test(value)) {
    return "not_allowed_for_commercial_use";
  }

  if (/public domain|cc0|cc by/.test(value)) {
    return "likely_commercial_use_allowed_verify_terms";
  }

  return "verify_license_manually";
}

// Openverse: ảnh có giấy phép mở
async function searchOpenverse(query, limit) {
  const url = new URL("https://api.openverse.org/v1/images/");

  url.searchParams.set("q", query);
  url.searchParams.set("page_size", String(limit));
  url.searchParams.set("license_type", "commercial");
  url.searchParams.set("category", "photograph");
  url.searchParams.set("aspect_ratio", "wide");
  url.searchParams.set("size", "large");
  url.searchParams.set("filter_dead", "true");

  const data = await getJson(url);

  return (data.results || []).map(item => ({
    source: "Openverse",
    title: clean(item.title),
    image_url: item.url,
    thumbnail_url: item.thumbnail,
    source_page: item.foreign_landing_url,
    creator: clean(item.creator || "Unknown"),
    creator_url: item.creator_url,
    license: item.license,
    license_version: item.license_version,
    license_url: item.license_url,
    attribution: item.attribution,
    width: item.width,
    height: item.height,
    commercial_status: "filtered_by_openverse_commercial_license"
  }));
}

// Wikimedia Commons: ảnh tư liệu và sự kiện
async function searchWikimedia(query, limit) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");

  url.search = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrnamespace: "6",
    gsrlimit: String(limit),
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "1000",
    format: "json",
    formatversion: "2"
  }).toString();

  const data = await getJson(url);

  return (data.query?.pages || []).flatMap(page => {
    const info = page.imageinfo?.[0];

    if (!info) return [];

    const meta = info.extmetadata || {};
    const license = clean(
      meta.LicenseShortName?.value ||
      meta.License?.value ||
      "Unknown"
    );

    return [{
      source: "Wikimedia Commons",
      title: page.title,
      image_url: info.thumburl || info.url,
      original_url: info.url,
      thumbnail_url: info.thumburl,
      source_page: info.descriptionurl,
      creator: clean(meta.Artist?.value || "Unknown"),
      license,
      license_url: meta.LicenseUrl?.value || null,
      attribution: clean(
        meta.Attribution?.value ||
        meta.Credit?.value ||
        ""
      ),
      commercial_status: commonsCommercialStatus(license)
    }];
  });
}

server.registerTool(
  "search_free_news_images",
  {
    description: `
      Find openly licensed images related to news articles.

      Search Openverse and Wikimedia Commons.

      Prefer specific search terms:
      event + location + person + action.

      Use English keywords when useful.

      Return direct image URLs, thumbnails, author,
      license, attribution and original source page.

      Never assume an image is free to reuse without
      checking its license.
    `,
    inputSchema: z.object({
      query: z.string().min(2).max(200),
      max_results: z.number().int().min(1).max(10).default(5)
    })
  },
  async ({ query, max_results }) => {
    const [openverse, wikimedia] = await Promise.allSettled([
      searchOpenverse(query, max_results),
      searchWikimedia(query, max_results)
    ]);

    const results = [];
    const errors = [];

    if (openverse.status === "fulfilled") {
      results.push(...openverse.value);
    } else {
      errors.push(`Openverse: ${openverse.reason.message}`);
    }

    if (wikimedia.status === "fulfilled") {
      results.push(...wikimedia.value);
    } else {
      errors.push(`Wikimedia: ${wikimedia.reason.message}`);
    }

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          query,
          total: results.length,
          results,
          errors,
          warning: "Verify image licenses, attribution and original source before publication."
        }, null, 2)
      }],
      isError: results.length === 0
    };
  }
);

// Start MCP over STDIO
const transport = new StdioServerTransport();
await server.connect(transport);
