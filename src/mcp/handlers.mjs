import {
  ECOSYSTEM_MAP,
  FONT_WEIGHTS,
  OPEN_DATASETS,
  THEME_PORT_PATHS,
  THEME_VARIANT_SUMMARIES,
} from './catalog.mjs';

const DEFAULT_TIMEOUT_MS = 7000;

async function fetchWithTimeout(fetchImpl, url, accept = 'application/json', apiKey = '') {
  const headers = {
    Accept: accept,
    'User-Agent': 'KarawangDev-MCP/1.0 (+https://mcp.karawangdev.com)',
  };
  if (apiKey && new URL(url).hostname.endsWith('.karawangdev.com')) {
    headers['X-API-Key'] = apiKey;
  }

  const res = await fetchImpl(url, {
    headers,
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Upstream ${url} merespons HTTP ${res.status}`);
  }
  return res;
}

async function fetchJson(fetchImpl, url, apiKey = '') {
  const res = await fetchWithTimeout(fetchImpl, url, 'application/json', apiKey);
  return res.json();
}

async function fetchText(fetchImpl, url, apiKey = '') {
  const res = await fetchWithTimeout(fetchImpl, url, 'text/plain, text/css, application/json', apiKey);
  return res.text();
}

function clampLimit(value, fallback = 20, max = 100) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.min(Math.floor(num), max);
}

function asTextResult(data) {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
  };
}

export async function executeTool(name, args = {}, ctx = {}) {
  const fetchImpl = ctx.fetchImpl || fetch;
  const apiKey = typeof ctx.apiKey === 'string' ? ctx.apiKey : '';

  switch (name) {
    case 'get_community_overview': {
      const section = typeof args.section === 'string' ? args.section : 'all';
      const data = await fetchJson(fetchImpl, 'https://karawangdev.com/api/v1/community.json');

      if (section === 'all') {
        return asTextResult({
          organization: data.organization,
          stats: data.stats,
          pulse: data.pulse,
          upcomingEvents: (data.events || []).filter((ev) => ev.status === 'upcoming'),
          officialProjects: data.officialProjects || [],
          recentReleases: (data.releases || []).slice(0, 5),
          discovery: data.discovery,
        });
      }

      const sectionMap = {
        stats: { stats: data.stats, generatedAt: data.generatedAt },
        pulse: { pulse: data.pulse, generatedAt: data.generatedAt },
        events: { events: data.events || [] },
        official: { officialProjects: data.officialProjects || [] },
        partners: { partners: data.partners || [] },
        releases: { releases: data.releases || [] },
        jobs: { jobs: data.jobs || [] },
        devlogs: { devlogs: data.devlogs || [] },
      };

      const selected = sectionMap[section];
      if (!selected) {
        throw new Error(
          `Section tidak dikenal: "${section}". Gunakan salah satu: all, stats, pulse, events, official, partners, releases, jobs, devlogs.`
        );
      }
      return asTextResult(selected);
    }

    case 'search_showcase_projects': {
      const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
      const topic = typeof args.topic === 'string' ? args.topic.trim().toLowerCase() : 'all';
      const category = typeof args.category === 'string' ? args.category.trim().toLowerCase() : 'all';
      const limit = clampLimit(args.limit, 15, 50);

      const data = await fetchJson(fetchImpl, 'https://karawangdev.com/api/v1/community.json');
      const official = (data.officialProjects || []).map((p) => ({ ...p, category: 'official' }));
      const member = (data.showcaseProjects || []).map((p) => ({ ...p, category: 'member' }));

      let pool = category === 'official' ? official : category === 'member' ? member : [...official, ...member];

      if (topic && topic !== 'all') {
        pool = pool.filter((p) => String(p.topic || '').toLowerCase() === topic);
      }

      if (query) {
        pool = pool.filter((p) => {
          const hay = [p.name, p.slug, p.description, p.techStack, p.authorUsername, p.topicLabel]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return hay.includes(query);
        });
      }

      return asTextResult({
        totalMatched: pool.length,
        returned: Math.min(pool.length, limit),
        projects: pool.slice(0, limit),
      });
    }

    case 'get_builder_leaderboard': {
      const zone = typeof args.zone === 'string' ? args.zone.trim().toLowerCase() : '';
      const limit = clampLimit(args.limit, 15, 30);
      const data = await fetchJson(fetchImpl, 'https://karawangdev.com/api/v1/community.json');

      let list = Array.isArray(data.leaderboard) ? data.leaderboard : [];
      if (zone) {
        list = list.filter((m) => String(m.zone || '').toLowerCase().includes(zone));
      }

      return asTextResult({
        total: list.length,
        builders: list.slice(0, limit),
      });
    }

    case 'get_karawang_weather': {
      const weather = await fetchJson(fetchImpl, 'https://karawangdev.com/api/v1/weather.json');
      return asTextResult(weather);
    }

    case 'list_open_datasets': {
      const category = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
      const filtered = category
        ? OPEN_DATASETS.filter((d) => d.cat.toLowerCase().includes(category))
        : OPEN_DATASETS;

      return asTextResult({
        source: 'https://open.karawangdev.com',
        totalDatasets: filtered.length,
        categories: Array.from(new Set(OPEN_DATASETS.map((d) => d.cat))),
        datasets: filtered.map((d) => ({
          ...d,
          endpoint: `https://open.karawangdev.com${d.api}`,
        })),
      });
    }

    case 'query_open_dataset': {
      const slug = typeof args.slug === 'string' ? args.slug.trim().toLowerCase() : '';
      const dataset = OPEN_DATASETS.find((d) => d.slug === slug);
      if (!dataset) {
        throw new Error(
          `Dataset "${slug}" tidak ditemukan. Panggil list_open_datasets untuk melihat daftar slug valid.`
        );
      }

      const limit = clampLimit(args.limit, 20, 100);
      const url = new URL(`https://open.karawangdev.com${dataset.api}`);
      if (typeof args.q === 'string' && args.q.trim()) url.searchParams.set('q', args.q.trim());
      if (typeof args.district === 'string' && args.district.trim()) {
        url.searchParams.set('district', args.district.trim());
      }
      if (dataset.format !== 'GeoJSON') {
        url.searchParams.set('limit', String(limit));
      }

      const payload = await fetchJson(fetchImpl, url.toString(), apiKey);

      if (dataset.format === 'GeoJSON' && payload && Array.isArray(payload.features)) {
        return asTextResult({
          dataset: dataset.title,
          slug: dataset.slug,
          format: 'GeoJSON',
          totalFeatures: payload.features.length,
          note: 'Geometri penuh tersedia langsung lewat endpoint API untuk mencegah overflow konteks AI.',
          endpoint: url.toString(),
          sampleProperties: payload.features.slice(0, limit).map((f) => ({
            properties: f.properties || {},
            geometryType: f.geometry?.type || null,
          })),
        });
      }

      return asTextResult({
        dataset: dataset.title,
        slug: dataset.slug,
        endpoint: url.toString(),
        ...payload,
      });
    }

    case 'search_open_karawang': {
      const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
      if (!query) {
        throw new Error('Parameter "query" wajib diisi (misalnya nama kecamatan, desa, rumah sakit, sekolah, atau kawasan industri).');
      }
      const datasetFilter = typeof args.dataset === 'string' ? args.dataset.trim().toLowerCase() : '';
      const limit = clampLimit(args.limit, 20, 50);

      const index = await fetchJson(fetchImpl, 'https://open.karawangdev.com/search-index.json');
      const entries = Array.isArray(index.entries) ? index.entries : [];

      const matched = entries.filter((entry) => {
        if (datasetFilter && String(entry.slug || '').toLowerCase() !== datasetFilter) return false;
        const hay = `${entry.label || ''} ${entry.sub || ''} ${entry.dataset || ''}`.toLowerCase();
        return hay.includes(query);
      });

      return asTextResult({
        query,
        totalMatched: matched.length,
        results: matched.slice(0, limit).map((e) => ({
          ...e,
          portalUrl: `https://open.karawangdev.com${e.url}`,
        })),
      });
    }

    case 'get_karawang_theme': {
      const variant = typeof args.variant === 'string' ? args.variant.trim().toLowerCase() : 'sanggabuana';
      const target = typeof args.target === 'string' ? args.target.trim().toLowerCase() : 'tokens';

      if (!['sanggabuana', 'pakisjaya', 'industrial', 'all'].includes(variant)) {
        throw new Error('Variant tidak valid. Gunakan: sanggabuana, pakisjaya, industrial, atau all.');
      }

      const pathEntry = THEME_PORT_PATHS[target];
      if (!pathEntry) {
        throw new Error(
          `Target "${target}" tidak valid. Gunakan: ${Object.keys(THEME_PORT_PATHS).join(', ')}.`
        );
      }

      if (typeof pathEntry === 'function') {
        const chosen = variant === 'all' ? 'sanggabuana' : variant;
        const filePath = pathEntry(chosen);
        const url = `https://theme.karawangdev.com${filePath}`;
        const content = await fetchText(fetchImpl, url);
        return asTextResult({
          variant: chosen,
          target,
          url,
          content,
        });
      }

      const url = `https://theme.karawangdev.com${pathEntry}`;
      if (target === 'tokens') {
        const allTokens = await fetchJson(fetchImpl, url);
        const filtered =
          variant === 'all'
            ? allTokens
            : {
                meta: allTokens.meta,
                variant: allTokens.variants?.[variant] || allTokens[variant] || THEME_VARIANT_SUMMARIES[variant],
              };
        return asTextResult({
          target,
          url,
          summary: variant === 'all' ? THEME_VARIANT_SUMMARIES : THEME_VARIANT_SUMMARIES[variant],
          tokens: filtered,
        });
      }

      const content = await fetchText(fetchImpl, url);
      return asTextResult({
        target,
        variant,
        url,
        content,
      });
    }

    case 'get_karawang_font': {
      const weightFilter = typeof args.weight === 'string' ? args.weight.trim().toLowerCase() : '';
      const includeCss = Boolean(args.includeCss);

      const weights = weightFilter
        ? FONT_WEIGHTS.filter(
            (w) => w.slug.includes(weightFilter) || w.weightName.toLowerCase().includes(weightFilter) || String(w.weightValue) === weightFilter
          )
        : FONT_WEIGHTS;

      const cssUrl = 'https://font.karawangdev.com/fonts/css/karawang-sans.css';
      const css = includeCss ? await fetchText(fetchImpl, cssUrl) : undefined;

      return asTextResult({
        family: 'KarawangSans',
        license: 'SIL OFL 1.1',
        portalUrl: 'https://font.karawangdev.com',
        cssUrl,
        htmlSnippet: `<link rel="stylesheet" href="${cssUrl}" />`,
        cssRule: `font-family: 'KarawangSans', system-ui, -apple-system, sans-serif;`,
        weights: weights.map((w) => ({
          ...w,
          woff2Url: `https://font.karawangdev.com/fonts/woff2/${w.fileStem}.woff2`,
          ttfUrl: `https://font.karawangdev.com/fonts/ttf/${w.fileStem}.ttf`,
          otfUrl: `https://font.karawangdev.com/fonts/otf/${w.fileStem}.otf`,
        })),
        ...(css ? { css } : {}),
      });
    }

    default:
      throw new Error(`Tool "${name}" tidak ditemukan.`);
  }
}

export async function readResource(uri, ctx = {}) {
  const fetchImpl = ctx.fetchImpl || fetch;

  switch (uri) {
    case 'karawang://ecosystem':
      return {
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(ECOSYSTEM_MAP, null, 2),
      };

    case 'karawang://open/catalog':
      return {
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(
          {
            source: 'https://open.karawangdev.com',
            openApiUrl: 'https://open.karawangdev.com/openapi.json',
            datasets: OPEN_DATASETS.map((d) => ({
              ...d,
              endpoint: `https://open.karawangdev.com${d.api}`,
            })),
          },
          null,
          2
        ),
      };

    case 'karawang://theme/css':
      return {
        uri,
        mimeType: 'text/css',
        text: await fetchText(fetchImpl, 'https://theme.karawangdev.com/ports/css/karawang.css'),
      };

    case 'karawang://font/css':
      return {
        uri,
        mimeType: 'text/css',
        text: await fetchText(fetchImpl, 'https://font.karawangdev.com/fonts/css/karawang-sans.css'),
      };

    case 'karawang://community/llms':
      return {
        uri,
        mimeType: 'text/plain',
        text: await fetchText(fetchImpl, 'https://karawangdev.com/llms.txt'),
      };

    default:
      throw new Error(`Resource URI "${uri}" tidak ditemukan.`);
  }
}

export function buildPrompt(name, args = {}) {
  switch (name) {
    case 'setup_karawang_design_system': {
      const framework = typeof args.framework === 'string' && args.framework.trim()
        ? args.framework.trim()
        : 'Astro / Tailwind CSS';
      const variant = typeof args.variant === 'string' && args.variant.trim()
        ? args.variant.trim()
        : 'sanggabuana';

      return {
        description: `Terapkan KarawangSans + palet Karawang (${variant}) ke proyek ${framework}.`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: [
                `Bantu saya mengintegrasikan design system resmi KarawangDev ke proyek ${framework}.`,
                `1. Panggil tool get_karawang_theme dengan variant="${variant}" dan target="css" (plus target="tailwind" jika memakai Tailwind).`,
                `2. Panggil tool get_karawang_font dengan includeCss=true untuk mendapatkan stylesheet & font-family KarawangSans.`,
                `3. Terapkan token CSS variables (--kd-bg-base, --kd-fg-primary, --kd-accent-primary, dst) dan font KarawangSans dengan kontras minimal WCAG AA serta berikan ringkasan file yang diubah.`,
              ].join('\n'),
            },
          },
        ],
      };
    }

    case 'build_karawang_civic_app': {
      const topic = typeof args.topic === 'string' && args.topic.trim()
        ? args.topic.trim()
        : 'kecamatan dan kawasan industri';

      return {
        description: `Rancang fitur/aplikasi memakai data asli Open Karawang untuk topik "${topic}".`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: [
                `Saya ingin membangun fitur/aplikasi bertema "${topic}" untuk Kabupaten Karawang memakai data akurat.`,
                `1. Panggil list_open_datasets untuk menemukan slug dataset paling relevan.`,
                `2. Panggil query_open_dataset atau search_open_karawang untuk memeriksa struktur kolom & contoh record asli (jangan mengarang nama kecamatan/desa/kode pos).`,
                `3. Implementasikan fetch ke endpoint resmi https://open.karawangdev.com/api/v1/<slug> beserta tipe data TypeScript yang akurat.`,
              ].join('\n'),
            },
          },
        ],
      };
    }

    case 'karawangdev_community_brief': {
      return {
        description: 'Buat ringkasan terkini komunitas KarawangDev (statistik, event, dan showcase proyek).',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: [
                `Ambil kondisi terbaru komunitas KarawangDev:`,
                `1. Panggil get_community_overview (section="all").`,
                `2. Panggil get_karawang_weather dan search_showcase_projects (limit=5).`,
                `3. Susun brief ringkas berbahasa Indonesia yang faktual (jumlah member, event upcoming nyata bila ada, top showcase, dan cuaca Karawang saat ini).`,
              ].join('\n'),
            },
          },
        ],
      };
    }

    default:
      throw new Error(`Prompt "${name}" tidak ditemukan.`);
  }
}
