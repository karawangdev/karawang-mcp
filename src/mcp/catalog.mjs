export const SERVER_INFO = {
  name: '@karawangdev/mcp',
  title: 'KarawangDev MCP Server',
  version: '1.0.0',
  homepage: 'https://mcp.karawangdev.com',
  endpoint: 'https://mcp.karawangdev.com/mcp',
  repository: 'https://github.com/karawangdev/karawang-mcp',
  supportedProtocolVersions: ['2025-06-18', '2025-03-26', '2024-11-05'],
};

export const ECOSYSTEM_MAP = {
  organization: {
    name: 'KarawangDev',
    tagline: 'Komunitas IT & Developer Open-Source Karawang',
    region: 'Karawang, Jawa Barat, Indonesia',
    github: 'https://github.com/karawangdev',
  },
  portals: [
    {
      name: 'KarawangDev Main Portal',
      url: 'https://karawangdev.com',
      repo: 'https://github.com/karawangdev/karawangdev-web',
      apis: [
        'https://karawangdev.com/api/v1/community.json',
        'https://karawangdev.com/api/v1/weather.json',
        'https://karawangdev.com/llms.txt',
      ],
    },
    {
      name: 'Open Karawang Civic Data',
      url: 'https://open.karawangdev.com',
      repo: 'https://github.com/karawangdev/open-karawang',
      apis: [
        'https://open.karawangdev.com/openapi.json',
        'https://open.karawangdev.com/search-index.json',
        'https://open.karawangdev.com/api/v1/districts',
      ],
    },
    {
      name: 'Karawang Theme',
      url: 'https://theme.karawangdev.com',
      repo: 'https://github.com/karawangdev/Karawang-theme',
      apis: [
        'https://theme.karawangdev.com/ports/css/karawang.css',
        'https://theme.karawangdev.com/ports/css/karawang-tokens.json',
        'https://theme.karawangdev.com/ports/tailwind/preset.js',
      ],
    },
    {
      name: 'KarawangSans Font',
      url: 'https://font.karawangdev.com',
      repo: 'https://github.com/karawangdev/karawang-font',
      apis: [
        'https://font.karawangdev.com/fonts/css/karawang-sans.css',
        'https://font.karawangdev.com/fonts/woff2/KarawangSans-Regular.woff2',
      ],
    },
    {
      name: 'Karawang AI Hub',
      url: 'https://ai.karawangdev.com',
      repo: 'https://github.com/karawangdev/Kara-ai',
      apis: ['https://ai.karawangdev.com/llms.txt'],
    },
    {
      name: 'KarawangDev MCP Server',
      url: 'https://mcp.karawangdev.com',
      repo: 'https://github.com/karawangdev/karawang-mcp',
      apis: [
        'https://mcp.karawangdev.com/mcp',
        'https://mcp.karawangdev.com/.well-known/mcp.json',
      ],
    },
  ],
};

export const OPEN_DATASETS = [
  { slug: 'districts', cat: 'Administrasi', title: '30 Kecamatan Karawang', format: 'JSON', api: '/api/v1/districts', desc: 'Daftar 30 kecamatan di Kabupaten Karawang beserta kode BPS, luas, koordinat, dan penduduk.' },
  { slug: 'villages', cat: 'Administrasi', title: '309 Desa & Kelurahan', format: 'JSON', api: '/api/v1/villages', desc: 'Daftar 309 desa/kelurahan lengkap dengan kode wilayah 10 digit dan kode pos.' },
  { slug: 'boundary', cat: 'Administrasi', title: 'Batas Wilayah Kabupaten Karawang', format: 'GeoJSON', api: '/api/v1/boundary', desc: 'Poligon batas wilayah Kabupaten Karawang EPSG:4326.' },
  { slug: 'districts-geojson', cat: 'Administrasi', title: 'Batas Wilayah 30 Kecamatan', format: 'GeoJSON', api: '/api/v1/districts-geojson', desc: 'Poligon batas administratif 30 kecamatan Karawang EPSG:4326.' },
  { slug: 'villages-geojson', cat: 'Administrasi', title: 'Batas Wilayah 309 Desa & Kelurahan', format: 'GeoJSON', api: '/api/v1/villages-geojson', desc: 'Poligon batas wilayah 309 desa dan kelurahan Karawang EPSG:4326.' },
  { slug: 'estates', cat: 'Industri', title: 'Kawasan Industri Karawang', format: 'JSON', api: '/api/v1/estates', desc: '12 kawasan industri utama (KIIC, Suryacipta, KIM, KNIC, Indotaisei, dll) dengan koordinat & luas.' },
  { slug: 'stats', cat: 'Ekonomi', title: 'Statistik Kunci BPS', format: 'JSON', api: '/api/v1/stats', desc: 'Ringkasan makro ekonomi, PDRB, penduduk, dan ketenagakerjaan 2025/2026.' },
  { slug: 'trade', cat: 'Ekonomi', title: 'Fasilitas Perdagangan 2025', format: 'JSON', api: '/api/v1/trade', desc: 'Rekapitulasi pasar tradisional, pusat perbelanjaan, dan fasilitas perdagangan.' },
  { slug: 'markets', cat: 'Ekonomi', title: 'Pasar Pemda Karawang', format: 'JSON', api: '/api/v1/markets', desc: 'Data 8 pasar resmi Pemerintah Daerah Kabupaten Karawang.' },
  { slug: 'umkm', cat: 'Ekonomi', title: 'Pelaku UMKM per Kecamatan', format: 'JSON', api: '/api/v1/umkm', desc: 'Jumlah pelaku UMKM per kecamatan di Kabupaten Karawang.' },
  { slug: 'cooperatives', cat: 'Ekonomi', title: 'Koperasi Unit Desa 2022', format: 'JSON', api: '/api/v1/cooperatives', desc: 'Sebaran Koperasi Unit Desa (KUD) per kecamatan.' },
  { slug: 'schools', cat: 'Pendidikan', title: 'Sekolah & Pendidikan 2025', format: 'JSON', api: '/api/v1/schools', desc: 'Rekap jumlah sekolah SD, SMP, SMA, SMK per kecamatan.' },
  { slug: 'schools-directory', cat: 'Pendidikan', title: 'Direktori Sekolah SIMDIK', format: 'JSON', api: '/api/v1/schools-directory', desc: 'Direktori 475 sekolah (TK, SD, SMP, PKBM) dengan NPSN, alamat, dan koordinat.' },
  { slug: 'dapodik-progres', cat: 'Pendidikan', title: 'Progres Dapodik Karawang', format: 'JSON', api: '/api/v1/dapodik-progres', desc: 'Rekapitulasi sinkronisasi Dapodik per kecamatan.' },
  { slug: 'health', cat: 'Kesehatan', title: 'Fasilitas Kesehatan 2025', format: 'JSON', api: '/api/v1/health', desc: 'Rekap rumah sakit, puskesmas, klinik, dan tenaga kesehatan.' },
  { slug: 'hospitals', cat: 'Kesehatan', title: 'Daftar Rumah Sakit Karawang', format: 'JSON', api: '/api/v1/hospitals', desc: 'Direktori 26 rumah sakit di Kabupaten Karawang beserta alamat.' },
  { slug: 'disasters', cat: 'Kebencanaan', title: 'Kejadian Bencana Karawang 2025', format: 'JSON', api: '/api/v1/disasters', desc: 'Histori kejadian banjir, angin kencang, dan longsor per kecamatan.' },
  { slug: 'ikk', cat: 'Pemerintahan', title: 'Indikator Kinerja Kunci (LPPD 2023)', format: 'JSON', api: '/api/v1/ikk', desc: '81 Indikator Kinerja Kunci penyelenggaraan Pemda Karawang.' },
  { slug: 'roads-condition', cat: 'Infrastruktur', title: 'Kondisi Jalan Kabupaten Karawang', format: 'JSON', api: '/api/v1/roads-condition', desc: 'Dataset 90 ruas dan kondisi jalan kabupaten Karawang.' },
  { slug: 'bridges', cat: 'Infrastruktur', title: 'Database Jembatan per Kecamatan', format: 'JSON', api: '/api/v1/bridges', desc: 'Rekapitulasi 541 data jembatan di seluruh kecamatan Karawang.' },
  { slug: 'cultural-facilities', cat: 'Pariwisata', title: 'Sarana Seni & Budaya Karawang', format: 'JSON', api: '/api/v1/cultural-facilities', desc: 'Data sanggar dan sarana kebudayaan Kabupaten Karawang.' },
  { slug: 'tourism', cat: 'Pariwisata', title: 'Destinasi Wisata Karawang', format: 'JSON', api: '/api/v1/tourism', desc: 'Katalog objek wisata alam, sejarah, religi, dan budaya Karawang.' },
];

export const THEME_VARIANT_SUMMARIES = {
  sanggabuana: {
    id: 'karawang-sanggabuana',
    name: 'Karawang: Sanggabuana',
    type: 'dark',
    elevation: '1,291 mdpl',
    region: 'Karawang Selatan (Pangkalan - Tegalwaru)',
    bgBase: '#090E0C',
    fgPrimary: '#E4ECE7',
    accentPrimary: '#34D399',
  },
  pakisjaya: {
    id: 'karawang-pakisjaya',
    name: 'Karawang: Pakisjaya',
    type: 'light',
    elevation: '0 mdpl',
    region: 'Karawang Utara (Pesisir Laut Jawa)',
    bgBase: '#F7F5EE',
    fgPrimary: '#161B18',
    accentPrimary: '#047857',
  },
  industrial: {
    id: 'karawang-industrial',
    name: 'Karawang: Industrial',
    type: 'dark',
    elevation: '45 mdpl',
    region: 'Karawang Tengah (Zona Industri)',
    bgBase: '#1E242B',
    fgPrimary: '#DCE3EA',
    accentPrimary: '#E5A952',
  },
};

export const THEME_PORT_PATHS = {
  tokens: '/ports/css/karawang-tokens.json',
  css: '/ports/css/karawang.css',
  tailwind: '/ports/tailwind/preset.js',
  'windows-terminal': '/ports/windows-terminal/karawang-schemes.json',
  zed: '/ports/zed/themes/karawang.json',
  ghostty: (variant) => `/ports/ghostty/karawang-${variant}`,
  kitty: (variant) => `/ports/kitty/karawang-${variant}.conf`,
  alacritty: (variant) => `/ports/alacritty/karawang-${variant}.toml`,
  wezterm: (variant) => `/ports/wezterm/karawang-${variant}.toml`,
  shiki: (variant) => `/ports/shiki/karawang-${variant}.json`,
  sonora: (variant) => `/ports/sonora/karawang/${variant}.json`,
  neovim: (variant) => `/ports/neovim/colors/karawang-${variant}.lua`,
  vscode: (variant) => `/ports/vscode/themes/karawang-${variant}-color-theme.json`,
};

export const FONT_WEIGHTS = [
  { slug: 'extralight', weightName: 'ExtraLight', weightValue: 200, italic: false, fileStem: 'KarawangSans-ExtraLight' },
  { slug: 'extralight-italic', weightName: 'ExtraLight Italic', weightValue: 200, italic: true, fileStem: 'KarawangSans-ExtraLightItalic' },
  { slug: 'light', weightName: 'Light', weightValue: 300, italic: false, fileStem: 'KarawangSans-Light' },
  { slug: 'light-italic', weightName: 'Light Italic', weightValue: 300, italic: true, fileStem: 'KarawangSans-LightItalic' },
  { slug: 'regular', weightName: 'Regular', weightValue: 400, italic: false, fileStem: 'KarawangSans-Regular' },
  { slug: 'italic', weightName: 'Italic', weightValue: 400, italic: true, fileStem: 'KarawangSans-Italic' },
  { slug: 'medium', weightName: 'Medium', weightValue: 500, italic: false, fileStem: 'KarawangSans-Medium' },
  { slug: 'medium-italic', weightName: 'Medium Italic', weightValue: 500, italic: true, fileStem: 'KarawangSans-MediumItalic' },
  { slug: 'semibold', weightName: 'SemiBold', weightValue: 600, italic: false, fileStem: 'KarawangSans-SemiBold' },
  { slug: 'semibold-italic', weightName: 'SemiBold Italic', weightValue: 600, italic: true, fileStem: 'KarawangSans-SemiBoldItalic' },
  { slug: 'bold', weightName: 'Bold', weightValue: 700, italic: false, fileStem: 'KarawangSans-Bold' },
  { slug: 'bold-italic', weightName: 'Bold Italic', weightValue: 700, italic: true, fileStem: 'KarawangSans-BoldItalic' },
  { slug: 'extrabold', weightName: 'ExtraBold', weightValue: 800, italic: false, fileStem: 'KarawangSans-ExtraBold' },
  { slug: 'extrabold-italic', weightName: 'ExtraBold Italic', weightValue: 800, italic: true, fileStem: 'KarawangSans-ExtraBoldItalic' },
];
