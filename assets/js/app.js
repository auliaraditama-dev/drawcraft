(function () {
  const STORAGE_KEY = "drawio_studio_lucide_v3";
  const SCRATCH_KEY = "drawio_studio_scratch_v3";
  const LAYOUT_KEY = "drawio_studio_layout_v3";
  const LIMITS = Object.freeze({
    fileBytes: 10 * 1024 * 1024,
    pages: 100,
    nodesPerPage: 2000,
    edgesPerPage: 5000,
    columnsPerTable: 500,
    scratchpadItems: 500,
    textLength: 5000,
  });

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  // --- 1. PRESET SKEMA DATABASE ---
  const DB_PRESETS = {
    ecommerce: `-- Skema Database E-Commerce / Toko Online
CREATE TABLE users (
  id BIGINT PRIMARY KEY,
  nama_lengkap VARCHAR(120) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP
);

CREATE TABLE categories (
  id INT PRIMARY KEY,
  nama_kategori VARCHAR(80) NOT NULL,
  slug VARCHAR(80) UNIQUE
);

CREATE TABLE products (
  id BIGINT PRIMARY KEY,
  category_id INT REFERENCES categories(id),
  nama_produk VARCHAR(150) NOT NULL,
  harga DECIMAL(12,2) NOT NULL,
  stok INT
);

CREATE TABLE orders (
  id BIGINT PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  nomor_invoice VARCHAR(40) UNIQUE,
  total_bayar DECIMAL(14,2),
  status VARCHAR(30)
);

CREATE TABLE order_items (
  id BIGINT PRIMARY KEY,
  order_id BIGINT REFERENCES orders(id),
  product_id BIGINT REFERENCES products(id),
  kuantitas INT NOT NULL,
  subtotal DECIMAL(12,2)
);

CREATE TABLE payments (
  id BIGINT PRIMARY KEY,
  order_id BIGINT REFERENCES orders(id),
  metode_bayar VARCHAR(40),
  status_bayar VARCHAR(30),
  waktu_bayar TIMESTAMP
);`,

    akademik: `-- Skema Database Sistem Akademik Kampus
CREATE TABLE fakultas (
  id INT PRIMARY KEY,
  kode_fakultas VARCHAR(10) UNIQUE NOT NULL,
  nama_fakultas VARCHAR(100) NOT NULL
);

CREATE TABLE prodi (
  id INT PRIMARY KEY,
  fakultas_id INT REFERENCES fakultas(id),
  nama_prodi VARCHAR(100) NOT NULL,
  jenjang VARCHAR(10)
);

CREATE TABLE dosen (
  id INT PRIMARY KEY,
  prodi_id INT REFERENCES prodi(id),
  nidn VARCHAR(20) UNIQUE NOT NULL,
  nama_dosen VARCHAR(120) NOT NULL
);

CREATE TABLE mahasiswa (
  id INT PRIMARY KEY,
  prodi_id INT REFERENCES prodi(id),
  dosen_id INT REFERENCES dosen(id),
  nim VARCHAR(20) UNIQUE NOT NULL,
  nama_mahasiswa VARCHAR(120) NOT NULL
);

CREATE TABLE mata_kuliah (
  id INT PRIMARY KEY,
  prodi_id INT REFERENCES prodi(id),
  kode_mk VARCHAR(15) UNIQUE,
  nama_mk VARCHAR(120) NOT NULL,
  sks INT
);

CREATE TABLE krs (
  id BIGINT PRIMARY KEY,
  mahasiswa_id INT REFERENCES mahasiswa(id),
  mata_kuliah_id INT REFERENCES mata_kuliah(id),
  semester VARCHAR(15),
  nilai_huruf VARCHAR(3)
);`,

    pos: `-- Skema Database Kasir POS & Inventori
CREATE TABLE outlets (
  id INT PRIMARY KEY,
  kode_outlet VARCHAR(20) UNIQUE NOT NULL,
  nama_outlet VARCHAR(100) NOT NULL,
  kota VARCHAR(60)
);

CREATE TABLE kasir (
  id INT PRIMARY KEY,
  outlet_id INT REFERENCES outlets(id),
  nama_kasir VARCHAR(100) NOT NULL,
  shift VARCHAR(20)
);

CREATE TABLE produk (
  id INT PRIMARY KEY,
  barcode VARCHAR(50) UNIQUE,
  nama_produk VARCHAR(120) NOT NULL,
  harga_jual DECIMAL(12,2)
);

CREATE TABLE stok_gudang (
  id INT PRIMARY KEY,
  outlet_id INT REFERENCES outlets(id),
  produk_id INT REFERENCES produk(id),
  jumlah_stok INT NOT NULL
);

CREATE TABLE transaksi (
  id BIGINT PRIMARY KEY,
  outlet_id INT REFERENCES outlets(id),
  kasir_id INT REFERENCES kasir(id),
  waktu_transaksi TIMESTAMP,
  total_akhir DECIMAL(14,2)
);

CREATE TABLE detail_transaksi (
  id BIGINT PRIMARY KEY,
  transaksi_id BIGINT REFERENCES transaksi(id),
  produk_id INT REFERENCES produk(id),
  qty INT NOT NULL,
  subtotal DECIMAL(12,2)
);`,

    saas: `// Sintaks DBML: Manajemen Proyek SaaS
Table workspaces {
  id uuid [pk]
  nama_workspace varchar(100) [nn]
  paket varchar(30)
}

Table members {
  id uuid [pk]
  workspace_id uuid [fk]
  nama_lengkap varchar(120) [nn]
  email varchar(150) [uq]
}

Table projects {
  id uuid [pk]
  workspace_id uuid [fk]
  owner_id uuid
  judul_proyek varchar(150) [nn]
}

Table tasks {
  id uuid [pk]
  project_id uuid [fk]
  assignee_id uuid
  judul_tugas varchar(200) [nn]
  status varchar(30)
}

Table comments {
  id uuid [pk]
  task_id uuid [fk]
  member_id uuid [fk]
  isi_komentar text
}

Ref: projects.owner_id > members.id
Ref: tasks.assignee_id > members.id`,
  };

  // --- 2. KATALOG PUSTAKA BENTUK LENGKAP (UMUM, FLOWCHART & BPMN, UML & JARINGAN) ---
  const SHAPE_CATEGORIES = [
    {
      id: "general",
      title: "Umum",
      items: [
        {
          type: "rect",
          label: "Persegi Panjang",
          w: 136,
          h: 64,
          fill: "#dbeafe",
          stroke: "#2563eb",
          text: "Persegi",
        },
        {
          type: "roundrect",
          label: "Sudut Bulat",
          w: 136,
          h: 64,
          fill: "#dcfce7",
          stroke: "#16a34a",
          radius: 14,
          text: "Kartu",
        },
        {
          type: "ellipse",
          label: "Lingkaran / Elips",
          w: 112,
          h: 74,
          fill: "#fef3c7",
          stroke: "#d97706",
          text: "Elips",
        },
        {
          type: "diamond",
          label: "Belah Ketupat",
          w: 124,
          h: 86,
          fill: "#ffedd5",
          stroke: "#ea580c",
          text: "Kondisi",
        },
        {
          type: "triangle",
          label: "Segitiga",
          w: 112,
          h: 90,
          fill: "#f3e8ff",
          stroke: "#9333ea",
          text: "Segitiga",
        },
        {
          type: "parallelogram",
          label: "Jajar Genjang",
          w: 140,
          h: 62,
          fill: "#e0e7ff",
          stroke: "#4f46e5",
          text: "Data",
        },
        {
          type: "cylinder",
          label: "Silinder / DB",
          w: 96,
          h: 94,
          fill: "#dbeafe",
          stroke: "#2563eb",
          text: "Database",
        },
        {
          type: "cloud",
          label: "Awan",
          w: 148,
          h: 88,
          fill: "#f1f5f9",
          stroke: "#475569",
          text: "Cloud",
        },
        {
          type: "sticky",
          label: "Catatan Tempel",
          w: 132,
          h: 110,
          fill: "#fef08a",
          stroke: "#eab308",
          shadow: true,
          text: "Catatan...",
        },
        {
          type: "text",
          label: "Teks Bebas",
          w: 140,
          h: 40,
          fill: "transparent",
          stroke: "transparent",
          text: "Teks Bebas",
        },
        {
          type: "actor",
          label: "Aktor / Pengguna",
          w: 68,
          h: 102,
          fill: "#dbeafe",
          stroke: "#2563eb",
          text: "Pengguna",
        },
        {
          type: "document",
          label: "Dokumen",
          w: 128,
          h: 76,
          fill: "#fef3c7",
          stroke: "#d97706",
          text: "Dokumen",
        },
      ],
    },
    {
      id: "flowchart",
      title: "Flowchart & BPMN",
      items: [
        {
          type: "rect",
          label: "Proses",
          w: 138,
          h: 64,
          fill: "#dbeafe",
          stroke: "#2563eb",
          text: "Proses",
        },
        {
          type: "diamond",
          label: "Keputusan",
          w: 130,
          h: 88,
          fill: "#fef3c7",
          stroke: "#d97706",
          text: "Valid?",
        },
        {
          type: "terminator",
          label: "Terminator",
          w: 138,
          h: 52,
          fill: "#dcfce7",
          stroke: "#16a34a",
          text: "Mulai / Selesai",
        },
        {
          type: "parallelogram",
          label: "Input / Output",
          w: 140,
          h: 62,
          fill: "#f3e8ff",
          stroke: "#9333ea",
          text: "Input / Output",
        },
        {
          type: "subprocess",
          label: "Sub-Proses",
          w: 138,
          h: 64,
          fill: "#dbeafe",
          stroke: "#2563eb",
          text: "Sub-Proses",
        },
        {
          type: "delay",
          label: "Penundaan",
          w: 132,
          h: 64,
          fill: "#ffedd5",
          stroke: "#ea580c",
          text: "Tunggu",
        },
        {
          type: "hexagon",
          label: "Persiapan",
          w: 134,
          h: 72,
          fill: "#e0f2fe",
          stroke: "#0284c7",
          text: "Inisialisasi",
        },
        {
          type: "offpage",
          label: "Konektor Halaman",
          w: 86,
          h: 78,
          fill: "#fce7f3",
          stroke: "#db2777",
          text: "Hal. 2",
        },
      ],
    },
    {
      id: "uml",
      title: "UML & Jaringan",
      items: [
        {
          type: "erd_table",
          label: "Tabel ERD",
          w: 224,
          h: 136,
          fill: "#ffffff",
          stroke: "#2563eb",
          headerColor: "#2563eb",
          tableName: "entitas_baru",
          columns: [
            {
              name: "id",
              type: "BIGINT",
              pk: true,
              fk: false,
              nn: true,
              uq: true,
            },
            {
              name: "nama",
              type: "VARCHAR(120)",
              pk: false,
              fk: false,
              nn: true,
              uq: false,
            },
            {
              name: "created_at",
              type: "TIMESTAMP",
              pk: false,
              fk: false,
              nn: false,
              uq: false,
            },
          ],
        },
        {
          type: "uml_class",
          label: "Kelas UML",
          w: 154,
          h: 102,
          fill: "#ffffff",
          stroke: "#2563eb",
          text: "NamaKelas\n+ id: int\n+ eksekusi(): void",
        },
        {
          type: "uml_interface",
          label: "Antarmuka",
          w: 150,
          h: 94,
          fill: "#f8fafc",
          stroke: "#4f46e5",
          text: "«interface»\nIRepository",
        },
        {
          type: "uml_package",
          label: "Paket",
          w: 146,
          h: 92,
          fill: "#fef3c7",
          stroke: "#d97706",
          text: "com.app.core",
        },
        {
          type: "uml_component",
          label: "Komponen",
          w: 146,
          h: 82,
          fill: "#e0e7ff",
          stroke: "#4f46e5",
          text: "AuthModule",
        },
        {
          type: "server",
          label: "Server",
          w: 100,
          h: 104,
          fill: "#f3e8ff",
          stroke: "#9333ea",
          text: "App Server",
        },
        {
          type: "router",
          label: "Router",
          w: 104,
          h: 76,
          fill: "#dbeafe",
          stroke: "#2563eb",
          text: "Core Router",
        },
        {
          type: "firewall",
          label: "Firewall",
          w: 112,
          h: 86,
          fill: "#fee2e2",
          stroke: "#dc2626",
          text: "WAF / Firewall",
        },
        {
          type: "cloud",
          label: "Cloud Storage",
          w: 148,
          h: 88,
          fill: "#e0f2fe",
          stroke: "#0284c7",
          text: "S3 Storage",
        },
        {
          type: "desktop",
          label: "Klien Desktop",
          w: 132,
          h: 92,
          fill: "#f1f5f9",
          stroke: "#475569",
          text: "Web Desktop",
        },
        {
          type: "mobile",
          label: "Aplikasi Mobile",
          w: 74,
          h: 114,
          fill: "#f1f5f9",
          stroke: "#475569",
          text: "iOS / Android",
        },
      ],
    },
  ];

  const COLOR_SWATCHES = [
    "#ffffff",
    "#f8fafc",
    "#dbeafe",
    "#dcfce7",
    "#fef3c7",
    "#ffedd5",
    "#fee2e2",
    "#f3e8ff",
    "#2563eb",
    "#0d9488",
    "#4f46e5",
    "#d97706",
    "#dc2626",
    "#7c3aed",
    "#475569",
    "#0f172a",
    "#0284c7",
    "transparent",
  ];

  const SQL_DATA_TYPES = [
    "INT",
    "BIGINT",
    "VARCHAR(100)",
    "VARCHAR(255)",
    "TEXT",
    "DECIMAL(12,2)",
    "BOOLEAN",
    "DATE",
    "TIMESTAMP",
    "UUID",
    "JSONB",
  ];

  // --- 3. PARSER SKEMA DATABASE (SQL DDL + DBML) ---
  function stripSchemaComments(source) {
    const input = String(source || "");
    let output = "";
    let quote = "";
    let block = false;
    let line = false;
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      const next = input[i + 1];
      if (line) {
        if (ch === "\n") {
          line = false;
          output += "\n";
        } else {
          output += " ";
        }
        continue;
      }
      if (block) {
        if (ch === "*" && next === "/") {
          output += "  ";
          i++;
          block = false;
        } else {
          output += ch === "\n" ? "\n" : " ";
        }
        continue;
      }
      if (quote) {
        output += ch;
        if (ch === quote) {
          if (next === quote && quote !== "]") {
            output += next;
            i++;
          } else if (input[i - 1] !== "\\") {
            quote = "";
          }
        }
        continue;
      }
      if (ch === "/" && next === "*") {
        output += "  ";
        i++;
        block = true;
        continue;
      }
      if (
        (ch === "-" && next === "-") ||
        (ch === "/" && next === "/") ||
        ch === "#"
      ) {
        output += ch === "#" ? " " : "  ";
        if (ch !== "#") i++;
        line = true;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === "`") {
        quote = ch;
        output += ch;
        continue;
      }
      output += ch;
    }
    return output;
  }

  function splitCommas(str) {
    const out = [];
    let buf = "";
    let depth = 0;
    let quote = "";
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const next = str[i + 1];
      if (quote) {
        buf += ch;
        if (ch === quote) {
          if (next === quote && quote !== "]") {
            buf += next;
            i++;
          } else if (str[i - 1] !== "\\") {
            quote = "";
          }
        }
        continue;
      }
      if (ch === "'" || ch === '"' || ch === "`") {
        quote = ch;
        buf += ch;
      } else if (ch === "(" || ch === "[") {
        depth++;
        buf += ch;
      } else if (ch === ")" || ch === "]") {
        depth = Math.max(0, depth - 1);
        buf += ch;
      } else if (ch === "," && depth === 0) {
        if (buf.trim()) out.push(buf.trim());
        buf = "";
      } else {
        buf += ch;
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }

  function unquoteIdentifier(value) {
    return String(value || "")
      .trim()
      .replace(/^`|`$/g, "")
      .replace(/^"|"$/g, "")
      .replace(/^\[|\]$/g, "");
  }

  function parseIdentifierPath(value) {
    const input = String(value || "").trim();
    const parts = [];
    let part = "";
    let quote = "";
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      const next = input[i + 1];
      if (quote) {
        part += ch;
        if (ch === quote) {
          if (next === quote && quote !== "]") {
            part += next;
            i++;
          } else if (input[i - 1] !== "\\") {
            quote = "";
          }
        }
        continue;
      }
      if (ch === "`" || ch === '"' || ch === "[") {
        quote = ch === "[" ? "]" : ch;
        part += ch;
      } else if (ch === ".") {
        if (part.trim()) parts.push(unquoteIdentifier(part));
        part = "";
      } else {
        part += ch;
      }
    }
    if (part.trim()) parts.push(unquoteIdentifier(part));
    return parts.filter(Boolean);
  }

  function parseQualifiedIdentifier(value) {
    const parts = parseIdentifierPath(value);
    return {
      schemaName: parts.length > 1 ? parts[parts.length - 2] : "",
      name: parts.length ? parts[parts.length - 1] : "",
      key: parts.map((part) => part.toLowerCase()).join("."),
    };
  }

  function finalIdentifier(value) {
    const parts = parseIdentifierPath(value);
    return parts.length ? parts[parts.length - 1] : unquoteIdentifier(value);
  }

  function qualifiedNameKey(schemaName, tableName) {
    return `${String(schemaName || "").toLowerCase()}\u0000${String(tableName || "").toLowerCase()}`;
  }

  function resolveParsedTable(tableMap, tableName, schemaName = "") {
    if (schemaName) return tableMap.get(qualifiedNameKey(schemaName, tableName)) || null;
    const exact = tableMap.get(qualifiedNameKey("", tableName));
    if (exact) return exact;
    const matches = [...tableMap.values()].filter(
      (table) => table.name.toLowerCase() === String(tableName || "").toLowerCase(),
    );
    return matches.length === 1 ? matches[0] : null;
  }

  function findBalancedClose(source, openIndex, openChar, closeChar) {
    let depth = 0;
    let quote = "";
    for (let i = openIndex; i < source.length; i++) {
      const ch = source[i];
      const next = source[i + 1];
      if (quote) {
        if (ch === quote) {
          if (next === quote && quote !== "]") i++;
          else if (source[i - 1] !== "\\") quote = "";
        }
        continue;
      }
      if (ch === "'" || ch === '"' || ch === "`") {
        quote = ch;
      } else if (ch === openChar) {
        depth++;
      } else if (ch === closeChar) {
        depth--;
        if (depth === 0) return i;
      }
    }
    return -1;
  }

  function parseDatabaseSchema(rawText, autoDetectFk = true) {
    const source = stripSchemaComments(rawText);
    const tables = [];
    const tableMap = new Map();
    const explicitRefs = [];
    const sqlRegex =
      /\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?((?:`[^`]+`|"[^"]+"|\[[^\]]+\]|[a-zA-Z_][\w$]*)(?:\s*\.\s*(?:`[^`]+`|"[^"]+"|\[[^\]]+\]|[a-zA-Z_][\w$]*))?)\s*\(/gi;
    let match;
    while ((match = sqlRegex.exec(source)) !== null) {
      const qualifiedTable = parseQualifiedIdentifier(match[1]);
      const tableName = qualifiedTable.name;
      const schemaName = qualifiedTable.schemaName;
      const openIndex = sqlRegex.lastIndex - 1;
      const closeIndex = findBalancedClose(source, openIndex, "(", ")");
      if (!tableName || closeIndex < 0) continue;
      const parsed = parseSQLBody(
        tableName,
        source.slice(openIndex + 1, closeIndex),
        schemaName,
      );
      const key = qualifiedNameKey(schemaName, tableName);
      if (!tableMap.has(key)) {
        tableMap.set(key, parsed);
        tables.push(parsed);
      }
      sqlRegex.lastIndex = closeIndex + 1;
    }

    const dbmlRegex =
      /\bTable\s+((?:`[^`]+`|"[^"]+"|\[[^\]]+\]|[a-zA-Z_][\w$.-]*))(?:\s+as\s+[\w$]+)?\s*\{/gi;
    while ((match = dbmlRegex.exec(source)) !== null) {
      const qualifiedTable = parseQualifiedIdentifier(match[1]);
      const tableName = qualifiedTable.name;
      const schemaName = qualifiedTable.schemaName;
      const openIndex = dbmlRegex.lastIndex - 1;
      const closeIndex = findBalancedClose(source, openIndex, "{", "}");
      if (!tableName || closeIndex < 0) continue;
      const key = qualifiedNameKey(schemaName, tableName);
      const parsed = parseDBMLBody(
        tableName,
        source.slice(openIndex + 1, closeIndex),
        schemaName,
      );
      if (!tableMap.has(key)) {
        tableMap.set(key, parsed);
        tables.push(parsed);
      }
      dbmlRegex.lastIndex = closeIndex + 1;
    }

    const refRegex =
      /\bRef\s*:\s*((?:`[^`]+`|"[^"]+"|[\w$.-]+))\.([\w$-]+)\s*([<>-])\s*((?:`[^`]+`|"[^"]+"|[\w$.-]+))\.([\w$-]+)/gi;
    while ((match = refRegex.exec(source)) !== null) {
      const leftTable = parseQualifiedIdentifier(match[1]);
      const rightTable = parseQualifiedIdentifier(match[4]);
      if (match[3] === "<") {
        explicitRefs.push({
          childTable: rightTable.name,
          childSchema: rightTable.schemaName,
          childCol: match[5],
          parentTable: leftTable.name,
          parentSchema: leftTable.schemaName,
          parentCol: match[2],
        });
      } else {
        explicitRefs.push({
          childTable: leftTable.name,
          childSchema: leftTable.schemaName,
          childCol: match[2],
          parentTable: rightTable.name,
          parentSchema: rightTable.schemaName,
          parentCol: match[5],
        });
      }
    }

    explicitRefs.forEach((ref) => {
      const child = resolveParsedTable(tableMap, ref.childTable, ref.childSchema);
      const col =
        child &&
        child.columns.find(
          (item) => item.name.toLowerCase() === ref.childCol.toLowerCase(),
        );
      if (col) {
        col.fk = true;
        col.refTable = ref.parentTable;
        col.refSchema = ref.parentSchema || child.schemaName || "";
        col.refCol = ref.parentCol;
      }
    });

    const relations = [];
    const seen = new Set();
    tables.forEach((table) => {
      table.columns.forEach((column) => {
        let target = column.refTable
          ? resolveParsedTable(tableMap, column.refTable, column.refSchema || table.schemaName)
          : null;
        if (
          !target &&
          autoDetectFk &&
          !column.pk &&
          /_id$/i.test(column.name)
        ) {
          const stem = column.name.replace(/_id$/i, "").toLowerCase();
          const candidates = new Set([
            stem,
            `${stem}s`,
            `${stem}es`,
            stem.replace(/y$/, "ies"),
          ]);
          const scopedCandidates = tables.filter(
            (candidate) =>
              candidate !== table &&
              candidates.has(candidate.name.toLowerCase()) &&
              String(candidate.schemaName || "").toLowerCase() ===
                String(table.schemaName || "").toLowerCase(),
          );
          const globalCandidates = tables.filter(
            (candidate) =>
              candidate !== table && candidates.has(candidate.name.toLowerCase()),
          );
          target = scopedCandidates.length === 1
            ? scopedCandidates[0]
            : scopedCandidates.length > 1 || table.schemaName
              ? null
              : globalCandidates.length === 1
                ? globalCandidates[0]
                : null;
          if (target) {
            column.fk = true;
            column.refTable = target.name;
            column.refSchema = target.schemaName || "";
            column.refCol = "id";
          }
        }
        if (target) {
          column.fk = true;
          const key = `${String(table.schemaName || "").toLowerCase()}.${table.name.toLowerCase()}.${column.name.toLowerCase()}->${String(target.schemaName || "").toLowerCase()}.${target.name.toLowerCase()}.${(column.refCol || "id").toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            relations.push({
              fromTable: target.name,
              fromSchema: target.schemaName || "",
              toTable: table.name,
              toSchema: table.schemaName || "",
              fromCol: column.refCol || "id",
              toCol: column.name,
            });
          }
        }
      });
    });

    const totalCols = tables.reduce(
      (total, table) => total + table.columns.length,
      0,
    );
    return { tables, relations, totalCols };
  }

  function parseSQLBody(tableName, body, schemaName = "") {
    const definitions = splitCommas(body);
    const columns = [];
    const primaryKeys = new Set();
    const foreignKeys = [];
    const uniqueGroups = [];
    const foreignKeyGroups = [];
    definitions.forEach((definition) => {
      const line = definition.trim().replace(/,$/, "");
      const pkMatch = line.match(
        /^(?:CONSTRAINT\s+[`"\w$-]+\s+)?PRIMARY\s+KEY\s*\(([^)]+)\)/i,
      );
      if (pkMatch) {
        splitCommas(pkMatch[1]).forEach((name) =>
          primaryKeys.add(finalIdentifier(name).toLowerCase()),
        );
        return;
      }
      const fkMatch = line.match(
        /^(?:CONSTRAINT\s+[`"\w$-]+\s+)?FOREIGN\s+KEY\s*\(([^)]+)\)\s*REFERENCES\s+((?:`[^`]+`|"[^"]+"|\[[^\]]+\]|[\w$]+)(?:\s*\.\s*(?:`[^`]+`|"[^"]+"|\[[^\]]+\]|[\w$]+))?)\s*\(([^)]+)\)/i,
      );
      if (fkMatch) {
        const localCols = splitCommas(fkMatch[1]).map(finalIdentifier);
        const refCols = splitCommas(fkMatch[3]).map(finalIdentifier);
        const refIdentifier = parseQualifiedIdentifier(fkMatch[2]);
        const refTable = refIdentifier.name;
        const refSchema = refIdentifier.schemaName || schemaName;
        foreignKeyGroups.push({
          columns: localCols,
          refTable,
          refSchema,
          refColumns: refCols,
        });
        localCols.forEach((name, index) =>
          foreignKeys.push({
            colName: name.toLowerCase(),
            refTable,
            refSchema,
            refCol: refCols[index] || "id",
          }),
        );
        return;
      }
      const uniqueMatch = line.match(
        /^(?:CONSTRAINT\s+[`"\w$-]+\s+)?UNIQUE(?:\s+(?:KEY|INDEX))?(?:\s+[`"\w$-]+)?\s*\(([^)]+)\)/i,
      );
      if (uniqueMatch) {
        const names = splitCommas(uniqueMatch[1]).map(finalIdentifier);
        if (names.length > 1) uniqueGroups.push(names);
        else if (names[0]) uniqueGroups.push(names);
        return;
      }
      if (
        /^(?:CONSTRAINT\b|UNIQUE\b|KEY\b|INDEX\b|CHECK\b|FULLTEXT\b|SPATIAL\b)/i.test(
          line,
        )
      )
        return;
      const columnMatch = line.match(
        /^(`[^`]+`|"[^"]+"|\[[^\]]+\]|[a-zA-Z_][\w$-]*)\s+([a-zA-Z][\w$]*(?:\s+(?:PRECISION|VARYING))?(?:\s*\([^)]*\))?(?:\s+(?:WITH\s+TIME\s+ZONE|WITHOUT\s+TIME\s+ZONE|UNSIGNED|ZEROFILL))?)([\s\S]*)$/i,
      );
      if (!columnMatch) return;
      const name = unquoteIdentifier(columnMatch[1]);
      const type = columnMatch[2].trim().replace(/\s+/g, " ").toUpperCase();
      const rest = columnMatch[3] || "";
      const refMatch = rest.match(
        /\bREFERENCES\s+((?:`[^`]+`|"[^"]+"|\[[^\]]+\]|[\w$]+)(?:\s*\.\s*(?:`[^`]+`|"[^"]+"|\[[^\]]+\]|[\w$]+))?)\s*(?:\(([^)]+)\))?/i,
      );
      const refIdentifier = refMatch ? parseQualifiedIdentifier(refMatch[1]) : null;
      columns.push({
        name,
        type,
        pk: /\bPRIMARY\s+KEY\b/i.test(rest),
        fk: !!refMatch,
        nn: /\bNOT\s+NULL\b/i.test(rest) || /\bPRIMARY\s+KEY\b/i.test(rest),
        uq: /\bUNIQUE\b/i.test(rest),
        refTable: refIdentifier ? refIdentifier.name : null,
        refSchema: refIdentifier ? (refIdentifier.schemaName || schemaName) : "",
        refCol: refMatch && refMatch[2] ? finalIdentifier(refMatch[2]) : "id",
      });
    });
    columns.forEach((column) => {
      if (primaryKeys.has(column.name.toLowerCase())) {
        column.pk = true;
        column.nn = true;
      }
      const foreignKey = foreignKeys.find(
        (item) => item.colName === column.name.toLowerCase(),
      );
      if (foreignKey) {
        column.fk = true;
        column.refTable = foreignKey.refTable;
        column.refSchema = foreignKey.refSchema || schemaName;
        column.refCol = foreignKey.refCol;
      }
    });
    const validColumnNames = new Set(
      columns.map((column) => column.name.toLowerCase()),
    );
    uniqueGroups
      .filter((group) => group.length === 1)
      .forEach((group) => {
        const column = columns.find(
          (item) => item.name.toLowerCase() === group[0].toLowerCase(),
        );
        if (column) column.uq = true;
      });
    return {
      name: tableName,
      schemaName,
      columns,
      uniqueGroups: uniqueGroups
        .map((group) =>
          group.filter((name) => validColumnNames.has(name.toLowerCase())),
        )
        .filter((group) => group.length > 1),
      foreignKeyGroups: foreignKeyGroups
        .map((group) => ({
          columns: group.columns.filter((name) =>
            validColumnNames.has(name.toLowerCase()),
          ),
          refTable: group.refTable,
          refSchema: group.refSchema || schemaName,
          refColumns: group.refColumns,
        }))
        .filter((group) => group.columns.length > 0),
    };
  }

  function parseDBMLBody(tableName, body, schemaName = "") {
    const columns = [];
    const indexRegex = /\bindexes\s*\{([\s\S]*?)\}/i;
    const indexMatch = body.match(indexRegex);
    const primaryIndex =
      indexMatch &&
      indexMatch[1].match(/\(([^)]+)\)\s*\[[^\]]*\bpk\b[^\]]*\]/i);
    const uniqueIndexes = [];
    if (indexMatch) {
      const uniqueRegex = /\(([^)]+)\)\s*\[[^\]]*\bunique\b[^\]]*\]/gi;
      let uniqueMatch;
      while ((uniqueMatch = uniqueRegex.exec(indexMatch[1])) !== null)
        uniqueIndexes.push(
          splitCommas(uniqueMatch[1]).map((name) => unquoteIdentifier(name)),
        );
    }
    body.split(/\r?\n/).forEach((rawLine) => {
      const line = rawLine.trim().replace(/,$/, "");
      if (!line || /^(?:indexes|index|note|note\s*:)/i.test(line)) return;
      const columnMatch = line.match(
        /^(`[^`]+`|"[^"]+"|\[[^\]]+\]|[\w$-]+)\s+(.+?)(?:\s+\[([\s\S]*)\])?$/,
      );
      if (!columnMatch) return;
      const name = unquoteIdentifier(columnMatch[1]);
      const type = columnMatch[2].trim().replace(/\s+/g, " ").toUpperCase();
      const attrs = columnMatch[3] || "";
      if (!name || !type || /^(?:PK|FK|UNIQUE|INDEX)$/i.test(name)) return;
      const refMatch = attrs.match(
        /\bref\s*:\s*[<>-]\s*((?:`[^`]+`|"[^"]+"|[\w$.-]+))(?:\.([\w$-]+))?/i,
      );
      const refIdentifier = refMatch ? parseQualifiedIdentifier(refMatch[1]) : null;
      columns.push({
        name,
        type,
        pk: /\bpk\b|\bprimary\s+key\b/i.test(attrs),
        fk: /\bfk\b/i.test(attrs) || !!refMatch,
        nn: /\bnot\s+null\b|\bnn\b/i.test(attrs) || /\bpk\b/i.test(attrs),
        uq: /\bunique\b|\buq\b/i.test(attrs),
        refTable: refIdentifier ? refIdentifier.name : null,
        refSchema: refIdentifier ? (refIdentifier.schemaName || schemaName) : "",
        refCol: refMatch && refMatch[2] ? refMatch[2] : "id",
      });
    });
    if (primaryIndex) {
      splitCommas(primaryIndex[1])
        .map(unquoteIdentifier)
        .forEach((name) => {
          const column = columns.find(
            (item) => item.name.toLowerCase() === name.toLowerCase(),
          );
          if (column) {
            column.pk = true;
            column.nn = true;
          }
        });
    }
    uniqueIndexes.forEach((names) => {
      if (names.length === 1) {
        const column = columns.find(
          (item) => item.name.toLowerCase() === names[0].toLowerCase(),
        );
        if (column) column.uq = true;
      }
    });
    return {
      name: tableName,
      schemaName,
      columns,
      uniqueGroups: uniqueIndexes,
      foreignKeyGroups: [],
    };
  }

  function buildERDGraph(parsed, headerColor = "#2563eb") {
    const { tables, relations } = parsed;
    if (!tables || tables.length === 0) return null;

    const sized = tables.map((tbl) => {
      const maxLen = tbl.columns.reduce(
        (mx, c) => Math.max(mx, c.name.length + c.type.length + 10),
        tbl.name.length + 8,
      );
      const w = Math.max(230, Math.min(330, maxLen * 7.6));
      const h = 34 + Math.max(1, tbl.columns.length) * 24 + 8;
      return { ...tbl, w, h };
    });

    const colsPerRow =
      sized.length <= 2 ? sized.length : sized.length <= 4 ? 2 : 3;
    const gapX = 100;
    const gapY = 90;
    let curX = 60;
    let curY = 50;
    let rowMaxH = 0;

    const nodes = sized.map((tbl, i) => {
      if (i > 0 && i % colsPerRow === 0) {
        curX = 60;
        curY += rowMaxH + gapY;
        rowMaxH = 0;
      }
      const node = createDefaultNode({
        id: `erd_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 9)}`,
        type: "erd_table",
        x: curX,
        y: curY,
        w: tbl.w,
        h: tbl.h,
        fill: "#ffffff",
        stroke: headerColor,
        headerColor,
        tableName: tbl.name,
        schemaName: tbl.schemaName || "",
        text: tbl.name,
        columns: tbl.columns,
        uniqueGroups: tbl.uniqueGroups || [],
        foreignKeyGroups: tbl.foreignKeyGroups || [],
        shadow: true,
      });
      curX += tbl.w + gapX;
      rowMaxH = Math.max(rowMaxH, tbl.h);
      return node;
    });

    const edges = [];
    relations.forEach((rel, i) => {
      const src = nodes.find(
        (n) =>
          n.tableName.toLowerCase() === rel.fromTable.toLowerCase() &&
          String(n.schemaName || "").toLowerCase() === String(rel.fromSchema || "").toLowerCase(),
      );
      const tgt = nodes.find(
        (n) =>
          n.tableName.toLowerCase() === rel.toTable.toLowerCase() &&
          String(n.schemaName || "").toLowerCase() === String(rel.toSchema || "").toLowerCase(),
      );
      if (!src || !tgt) return;

      const dx = tgt.x + tgt.w / 2 - (src.x + src.w / 2);
      const dy = tgt.y + tgt.h / 2 - (src.y + src.h / 2);
      let sourcePort = "e";
      let targetPort = "w";
      if (Math.abs(dx) >= Math.abs(dy)) {
        sourcePort = dx >= 0 ? "e" : "w";
        targetPort = dx >= 0 ? "w" : "e";
      } else {
        sourcePort = dy >= 0 ? "s" : "n";
        targetPort = dy >= 0 ? "n" : "s";
      }

      edges.push(
        createDefaultEdge({
          id: "rel_" + i + "_" + Date.now(),
          source: src.id,
          sourcePort,
          target: tgt.id,
          targetPort,
          label: rel.toCol,
          erdRelationKey: `${src.id}:${tgt.id}:${rel.toCol}`,
          erdColumnName: rel.toCol,
          routing: "orthogonal",
          arrow: "erd-1n",
          stroke: "#475569",
          strokeWidth: 1.8,
        }),
      );
    });

    return { nodes, edges };
  }

  // --- 4. 5 TEMPLATE SIAP PAKAI ---
  function getTemplateContent(tplKey) {
    if (tplKey === "erd_ecommerce") {
      const parsed = parseDatabaseSchema(DB_PRESETS.ecommerce, true);
      const res = buildERDGraph(parsed, "#2563eb");
      return { title: "ERD_Sistem_E_Commerce", ...res };
    }

    if (tplKey === "flowchart_login") {
      return {
        title: "Flowchart_Proses_Login_Autentikasi",
        nodes: [
          createDefaultNode({
            id: "fl1",
            type: "terminator",
            x: 320,
            y: 40,
            w: 144,
            h: 50,
            text: "Mulai",
            fill: "#dcfce7",
            stroke: "#16a34a",
            bold: true,
          }),
          createDefaultNode({
            id: "fl2",
            type: "parallelogram",
            x: 308,
            y: 130,
            w: 168,
            h: 60,
            text: "Input Email &\nKata Sandi",
            fill: "#dbeafe",
            stroke: "#2563eb",
          }),
          createDefaultNode({
            id: "fl3",
            type: "diamond",
            x: 322,
            y: 230,
            w: 140,
            h: 88,
            text: "Kredensial\nValid?",
            fill: "#fef3c7",
            stroke: "#d97706",
          }),
          createDefaultNode({
            id: "fl4",
            type: "rect",
            x: 540,
            y: 244,
            w: 156,
            h: 60,
            text: "Tampilkan Pesan\nError Autentikasi",
            fill: "#fee2e2",
            stroke: "#dc2626",
          }),
          createDefaultNode({
            id: "fl5",
            type: "subprocess",
            x: 312,
            y: 365,
            w: 160,
            h: 60,
            text: "Terbitkan Token\nJWT & Refresh",
            fill: "#f3e8ff",
            stroke: "#9333ea",
          }),
          createDefaultNode({
            id: "fl6",
            type: "terminator",
            x: 320,
            y: 470,
            w: 144,
            h: 50,
            text: "Masuk Dashboard",
            fill: "#dcfce7",
            stroke: "#16a34a",
            bold: true,
          }),
        ],
        edges: [
          createDefaultEdge({
            source: "fl1",
            sourcePort: "s",
            target: "fl2",
            targetPort: "n",
            routing: "orthogonal",
            arrow: "arrow",
          }),
          createDefaultEdge({
            source: "fl2",
            sourcePort: "s",
            target: "fl3",
            targetPort: "n",
            routing: "orthogonal",
            arrow: "arrow",
          }),
          createDefaultEdge({
            source: "fl3",
            sourcePort: "e",
            target: "fl4",
            targetPort: "w",
            label: "Tidak",
            routing: "orthogonal",
            arrow: "arrow",
          }),
          createDefaultEdge({
            source: "fl4",
            sourcePort: "n",
            target: "fl2",
            targetPort: "e",
            label: "Ulangi",
            routing: "orthogonal",
            arrow: "arrow",
          }),
          createDefaultEdge({
            source: "fl3",
            sourcePort: "s",
            target: "fl5",
            targetPort: "n",
            label: "Ya",
            routing: "orthogonal",
            arrow: "arrow",
          }),
          createDefaultEdge({
            source: "fl5",
            sourcePort: "s",
            target: "fl6",
            targetPort: "n",
            routing: "orthogonal",
            arrow: "arrow",
          }),
        ],
      };
    }

    if (tplKey === "microservices") {
      return {
        title: "Arsitektur_Microservices_Cloud",
        nodes: [
          createDefaultNode({
            id: "ms1",
            type: "desktop",
            x: 60,
            y: 185,
            w: 136,
            h: 90,
            text: "Web & Mobile\nClients",
            fill: "#f1f5f9",
            stroke: "#475569",
          }),
          createDefaultNode({
            id: "ms2",
            type: "firewall",
            x: 260,
            y: 190,
            w: 128,
            h: 80,
            text: "API Gateway\n& WAF",
            fill: "#ffedd5",
            stroke: "#ea580c",
          }),
          createDefaultNode({
            id: "ms3",
            type: "server",
            x: 460,
            y: 60,
            w: 112,
            h: 94,
            text: "Auth Service",
            fill: "#dbeafe",
            stroke: "#2563eb",
          }),
          createDefaultNode({
            id: "ms4",
            type: "server",
            x: 460,
            y: 183,
            w: 112,
            h: 94,
            text: "Order Service",
            fill: "#dcfce7",
            stroke: "#16a34a",
          }),
          createDefaultNode({
            id: "ms5",
            type: "server",
            x: 460,
            y: 306,
            w: 112,
            h: 94,
            text: "Billing Service",
            fill: "#f3e8ff",
            stroke: "#9333ea",
          }),
          createDefaultNode({
            id: "ms6",
            type: "cylinder",
            x: 650,
            y: 183,
            w: 98,
            h: 94,
            text: "Cluster DB",
            fill: "#dbeafe",
            stroke: "#2563eb",
          }),
        ],
        edges: [
          createDefaultEdge({
            source: "ms1",
            sourcePort: "e",
            target: "ms2",
            targetPort: "w",
            label: "HTTPS",
            routing: "orthogonal",
            arrow: "arrow",
          }),
          createDefaultEdge({
            source: "ms2",
            sourcePort: "e",
            target: "ms3",
            targetPort: "w",
            routing: "orthogonal",
            arrow: "arrow",
          }),
          createDefaultEdge({
            source: "ms2",
            sourcePort: "e",
            target: "ms4",
            targetPort: "w",
            routing: "orthogonal",
            arrow: "arrow",
          }),
          createDefaultEdge({
            source: "ms2",
            sourcePort: "e",
            target: "ms5",
            targetPort: "w",
            routing: "orthogonal",
            arrow: "arrow",
          }),
          createDefaultEdge({
            source: "ms4",
            sourcePort: "e",
            target: "ms6",
            targetPort: "w",
            label: "gRPC / SQL",
            routing: "straight",
            arrow: "both",
          }),
        ],
      };
    }

    if (tplKey === "mindmap_product") {
      return {
        title: "Mind_Map_Peluncuran_Produk",
        nodes: [
          createDefaultNode({
            id: "mm1",
            type: "cloud",
            x: 330,
            y: 190,
            w: 170,
            h: 94,
            text: "Peluncuran Produk\nQ4 2026",
            fill: "#fef3c7",
            stroke: "#d97706",
            bold: true,
            fontSize: 13,
          }),
          createDefaultNode({
            id: "mm2",
            type: "roundrect",
            x: 80,
            y: 80,
            w: 150,
            h: 58,
            text: "Riset Pasar &\nValidasi User",
            fill: "#dbeafe",
            stroke: "#2563eb",
            radius: 14,
          }),
          createDefaultNode({
            id: "mm3",
            type: "roundrect",
            x: 80,
            y: 300,
            w: 150,
            h: 58,
            text: "Desain UI/UX\n& Prototipe",
            fill: "#dcfce7",
            stroke: "#16a34a",
            radius: 14,
          }),
          createDefaultNode({
            id: "mm4",
            type: "roundrect",
            x: 590,
            y: 80,
            w: 150,
            h: 58,
            text: "Pengembangan\nSistem Inti",
            fill: "#f3e8ff",
            stroke: "#9333ea",
            radius: 14,
          }),
          createDefaultNode({
            id: "mm5",
            type: "roundrect",
            x: 590,
            y: 300,
            w: 150,
            h: 58,
            text: "Kampanye Rilis\n& Analitik",
            fill: "#ffedd5",
            stroke: "#ea580c",
            radius: 14,
          }),
        ],
        edges: [
          createDefaultEdge({
            source: "mm1",
            sourcePort: "w",
            target: "mm2",
            targetPort: "e",
            routing: "curved",
            arrow: "none",
            stroke: "#2563eb",
          }),
          createDefaultEdge({
            source: "mm1",
            sourcePort: "w",
            target: "mm3",
            targetPort: "e",
            routing: "curved",
            arrow: "none",
            stroke: "#16a34a",
          }),
          createDefaultEdge({
            source: "mm1",
            sourcePort: "e",
            target: "mm4",
            targetPort: "w",
            routing: "curved",
            arrow: "none",
            stroke: "#9333ea",
          }),
          createDefaultEdge({
            source: "mm1",
            sourcePort: "e",
            target: "mm5",
            targetPort: "w",
            routing: "curved",
            arrow: "none",
            stroke: "#ea580c",
          }),
        ],
      };
    }

    // Bagan Organisasi Perusahaan
    return {
      title: "Bagan_Organisasi_Perusahaan",
      nodes: [
        createDefaultNode({
          id: "org1",
          type: "roundrect",
          x: 330,
          y: 45,
          w: 170,
          h: 64,
          text: "Direktur Utama\n(CEO)",
          fill: "#dbeafe",
          stroke: "#2563eb",
          bold: true,
          radius: 10,
        }),
        createDefaultNode({
          id: "org2",
          type: "roundrect",
          x: 110,
          y: 175,
          w: 160,
          h: 60,
          text: "VP Engineering\n(CTO)",
          fill: "#dcfce7",
          stroke: "#16a34a",
          radius: 10,
        }),
        createDefaultNode({
          id: "org3",
          type: "roundrect",
          x: 335,
          y: 175,
          w: 160,
          h: 60,
          text: "VP Produk &\nDesain",
          fill: "#fef3c7",
          stroke: "#d97706",
          radius: 10,
        }),
        createDefaultNode({
          id: "org4",
          type: "roundrect",
          x: 560,
          y: 175,
          w: 160,
          h: 60,
          text: "VP Operasional\n& Keuangan",
          fill: "#f3e8ff",
          stroke: "#9333ea",
          radius: 10,
        }),
        createDefaultNode({
          id: "org5",
          type: "rect",
          x: 50,
          y: 300,
          w: 130,
          h: 54,
          text: "Tim Frontend",
          fill: "#f8fafc",
          stroke: "#64748b",
        }),
        createDefaultNode({
          id: "org6",
          type: "rect",
          x: 200,
          y: 300,
          w: 130,
          h: 54,
          text: "Tim Backend",
          fill: "#f8fafc",
          stroke: "#64748b",
        }),
      ],
      edges: [
        createDefaultEdge({
          source: "org1",
          sourcePort: "s",
          target: "org2",
          targetPort: "n",
          routing: "orthogonal",
          arrow: "none",
        }),
        createDefaultEdge({
          source: "org1",
          sourcePort: "s",
          target: "org3",
          targetPort: "n",
          routing: "orthogonal",
          arrow: "none",
        }),
        createDefaultEdge({
          source: "org1",
          sourcePort: "s",
          target: "org4",
          targetPort: "n",
          routing: "orthogonal",
          arrow: "none",
        }),
        createDefaultEdge({
          source: "org2",
          sourcePort: "s",
          target: "org5",
          targetPort: "n",
          routing: "orthogonal",
          arrow: "none",
        }),
        createDefaultEdge({
          source: "org2",
          sourcePort: "s",
          target: "org6",
          targetPort: "n",
          routing: "orthogonal",
          arrow: "none",
        }),
      ],
    };
  }

  // --- 5. STATE UTAMA APLIKASI ---
  let scratchpadItems = loadScratchpad();
  let clipboardNodes = [];
  let clipboardEdges = [];
  let storageErrorNotified = false;
  let storageLoadBlocked = false;

  const state = {
    title: "ERD_Sistem_E_Commerce",
    pages: [],
    activePageIdx: 0,
    selectedNodeIds: [],
    selectedEdgeId: null,
    activeCategory: "all",
    activeInspectorTab: "style",
    activeTool: "select", // 'select', 'pan', 'text', 'connect'
    showGrid: true,
    snapToGrid: true,
    smartGuides: true,
    sketchMode: false,
    gridSize: 20,
    darkMode: false,
    leftDrawerOpen: true,
    rightDrawerOpen: true,
    leftDrawerWidth: 260,
    rightDrawerWidth: 290,
    spaceHeld: false,
    history: [],
    historyIdx: -1,
  };

  function curPage() {
    return state.pages[state.activePageIdx];
  }

  function createDefaultNode(p) {
    return {
      id: p.id || "n_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      type: p.type || "rect",
      x: p.x ?? 180,
      y: p.y ?? 160,
      w: p.w ?? 136,
      h: p.h ?? 64,
      text: p.text ?? "Teks",
      fill: p.fill ?? "#dbeafe",
      stroke: p.stroke ?? "#2563eb",
      headerColor: p.headerColor ?? "#2563eb",
      tableName: p.tableName ?? "nama_tabel",
      schemaName: p.schemaName ?? "",
      columns: Array.isArray(p.columns)
        ? p.columns.map((c) => ({
            ...c,
            refSchema: c?.refSchema ?? "",
          }))
        : [],
      uniqueGroups: Array.isArray(p.uniqueGroups)
        ? p.uniqueGroups.map((group) => [...group])
        : [],
      foreignKeyGroups: Array.isArray(p.foreignKeyGroups)
        ? p.foreignKeyGroups.map((group) => ({
            ...group,
            columns: [...(group.columns || [])],
            refColumns: [...(group.refColumns || [])],
          }))
        : [],
      strokeWidth: p.strokeWidth ?? 1.8,
      strokeStyle: p.strokeStyle ?? "solid",
      radius: p.radius ?? 0,
      opacity: p.opacity ?? 1,
      shadow: p.shadow ?? false,
      sketch: p.sketch ?? false,
      fontSize: p.fontSize ?? 12.5,
      fontFamily: p.fontFamily ?? "'Plus Jakarta Sans', sans-serif",
      bold: p.bold ?? false,
      italic: p.italic ?? false,
      underline: p.underline ?? false,
      textAlign: p.textAlign ?? "center",
      textColor: p.textColor ?? "#0f172a",
    };
  }

  function createDefaultEdge(p) {
    return {
      id: p.id || "e_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      source: p.source,
      sourcePort: p.sourcePort || "s",
      target: p.target,
      targetPort: p.targetPort || "n",
      label: p.label ?? "",
      routing: p.routing || "orthogonal", // 'orthogonal', 'straight', 'curved'
      arrow: p.arrow || "arrow", // 'arrow', 'both', 'none', 'erd-1n', 'erd-11'
      stroke: p.stroke || "#475569",
      strokeWidth: p.strokeWidth ?? 1.8,
      strokeStyle: p.strokeStyle || "solid",
      erdRelationKey: p.erdRelationKey || null,
      erdColumnName: p.erdColumnName || null,
    };
  }

  function normalizeProject(input) {
    if (!input || typeof input !== "object" || !Array.isArray(input.pages))
      throw new Error("Struktur proyek tidak valid.");
    if (input.pages.length < 1 || input.pages.length > LIMITS.pages)
      throw new Error("Jumlah halaman harus antara 1 dan 100.");
    const allowedTypes = new Set([
      "rect",
      "roundrect",
      "terminator",
      "ellipse",
      "diamond",
      "triangle",
      "hexagon",
      "parallelogram",
      "cylinder",
      "cloud",
      "document",
      "sticky",
      "subprocess",
      "delay",
      "offpage",
      "uml_class",
      "uml_interface",
      "uml_package",
      "uml_component",
      "actor",
      "router",
      "server",
      "firewall",
      "desktop",
      "mobile",
      "text",
      "erd_table",
    ]);
    const allowedFonts = new Set([
      "'Plus Jakarta Sans', sans-serif",
      "'Architects Daughter', cursive",
      "'JetBrains Mono', monospace",
      "Arial, sans-serif",
      "Georgia, serif",
      "monospace",
    ]);
    const safeText = (value, fallback = "", max = 5000) =>
      String(value ?? fallback).slice(0, max);
    const safeNumber = (value, fallback, min, max) => {
      const number = Number(value);
      return Number.isFinite(number)
        ? Math.max(min, Math.min(max, number))
        : fallback;
    };
    const safeColor = (value, fallback) => {
      const color = String(value || "").trim();
      return /^(#[0-9a-f]{3,8}|transparent|rgba?\([\d\s.,%]+\))$/i.test(color)
        ? color
        : fallback;
    };
    const safeId = (value, prefix, used) => {
      let id = String(value || "")
        .replace(/[^a-zA-Z0-9_-]/g, "")
        .slice(0, 80);
      if (!id || used.has(id)) {
        let counter = 1;
        const base = prefix;
        id = `${base}_${counter}`;
        while (used.has(id)) id = `${base}_${++counter}`;
      }
      used.add(id);
      return id;
    };
    const usedPageIds = new Set();
    const cleanPages = input.pages.map((sourcePage, pageIndex) => {
      if (
        !sourcePage ||
        typeof sourcePage !== "object" ||
        Array.isArray(sourcePage)
      )
        throw new Error(`Halaman ${pageIndex + 1} tidak valid.`);
      if (!Array.isArray(sourcePage.nodes) || !Array.isArray(sourcePage.edges))
        throw new Error(`Struktur objek halaman ${pageIndex + 1} tidak valid.`);
      if (sourcePage.nodes.length > LIMITS.nodesPerPage || sourcePage.edges.length > LIMITS.edgesPerPage)
        throw new Error(`Halaman ${pageIndex + 1} melebihi batas objek.`);
      const usedNodeIds = new Set();
      const idMap = new Map();
      const nodes = sourcePage.nodes.map((sourceNode, nodeIndex) => {
        if (
          !sourceNode ||
          typeof sourceNode !== "object" ||
          Array.isArray(sourceNode)
        )
          throw new Error(
            `Objek ${nodeIndex + 1} di halaman ${pageIndex + 1} tidak valid.`,
          );
        const oldId = String(sourceNode.id || "");
        if (oldId && idMap.has(oldId))
          throw new Error(
            `ID objek duplikat ditemukan pada halaman ${pageIndex + 1}.`,
          );
        const id = safeId(
          oldId,
          `node_${pageIndex + 1}_${nodeIndex + 1}`,
          usedNodeIds,
        );
        if (oldId) idMap.set(oldId, id);
        const type = allowedTypes.has(sourceNode.type)
          ? sourceNode.type
          : "rect";
        if (Array.isArray(sourceNode.columns) && sourceNode.columns.length > LIMITS.columnsPerTable)
          throw new Error(`Tabel ${sourceNode.tableName || nodeIndex + 1} melebihi batas ${LIMITS.columnsPerTable} kolom.`);
        const columns = Array.isArray(sourceNode.columns)
          ? sourceNode.columns.map((column) => ({
              name: safeText(column?.name, "column", 128).replace(
                /[^a-zA-Z0-9_$-]/g,
                "_",
              ),
              type: safeText(column?.type, "TEXT", 80).replace(
                /[^a-zA-Z0-9_ (),.\[\]']/g,
                "",
              ),
              pk: !!column?.pk,
              fk: !!column?.fk,
              nn: !!column?.nn,
              uq: !!column?.uq,
              refTable:
                safeText(column?.refTable, "", 128).replace(
                  /[^a-zA-Z0-9_$-]/g,
                  "_",
                ) || null,
              refSchema: safeText(column?.refSchema, "", 128).replace(
                /[^a-zA-Z0-9_$-]/g,
                "_",
              ),
              refCol: safeText(column?.refCol, "id", 128).replace(
                /[^a-zA-Z0-9_$-]/g,
                "_",
              ),
            }))
          : [];
        const validColumnNames = new Set(
          columns.map((column) => column.name.toLowerCase()),
        );
        const uniqueGroups = Array.isArray(sourceNode.uniqueGroups)
          ? sourceNode.uniqueGroups
              .slice(0, 500)
              .map((group) =>
                Array.isArray(group)
                  ? group
                      .map((name) =>
                        safeText(name, "", 128).replace(
                          /[^a-zA-Z0-9_$-]/g,
                          "_",
                        ),
                      )
                      .filter((name) =>
                        validColumnNames.has(name.toLowerCase()),
                      )
                  : [],
              )
              .filter((group) => group.length > 0)
          : [];
        const foreignKeyGroups = Array.isArray(sourceNode.foreignKeyGroups)
          ? sourceNode.foreignKeyGroups
              .slice(0, 500)
              .map((group) => ({
                columns: Array.isArray(group?.columns)
                  ? group.columns
                      .map((name) =>
                        safeText(name, "", 128).replace(
                          /[^a-zA-Z0-9_$-]/g,
                          "_",
                        ),
                      )
                      .filter((name) =>
                        validColumnNames.has(name.toLowerCase()),
                      )
                  : [],
                refTable: safeText(group?.refTable, "", 128).replace(
                  /[^a-zA-Z0-9_$-]/g,
                  "_",
                ),
                refSchema: safeText(group?.refSchema, "", 128).replace(
                  /[^a-zA-Z0-9_$-]/g,
                  "_",
                ),
                refColumns: Array.isArray(group?.refColumns)
                  ? group.refColumns
                      .slice(0, 100)
                      .map((name) =>
                        safeText(name, "id", 128).replace(
                          /[^a-zA-Z0-9_$-]/g,
                          "_",
                        ),
                      )
                  : [],
              }))
              .filter((group) => group.columns.length > 0 && group.refTable)
          : [];
        return {
          id,
          type,
          x: safeNumber(sourceNode.x, 180, -100000, 100000),
          y: safeNumber(sourceNode.y, 160, -100000, 100000),
          w: safeNumber(sourceNode.w, 136, 24, 5000),
          h: safeNumber(sourceNode.h, 64, 24, 5000),
          text: safeText(sourceNode.text, "Teks"),
          fill: safeColor(sourceNode.fill, "#dbeafe"),
          stroke: safeColor(sourceNode.stroke, "#2563eb"),
          headerColor: safeColor(sourceNode.headerColor, "#2563eb"),
          tableName: safeText(sourceNode.tableName, "nama_tabel", 128).replace(
            /[^a-zA-Z0-9_$-]/g,
            "_",
          ),
          schemaName: safeText(sourceNode.schemaName, "", 128).replace(
            /[^a-zA-Z0-9_$-]/g,
            "_",
          ),
          columns,
          uniqueGroups,
          foreignKeyGroups,
          strokeWidth: safeNumber(sourceNode.strokeWidth, 1.8, 0.2, 20),
          strokeStyle: ["solid", "dashed", "dotted"].includes(
            sourceNode.strokeStyle,
          )
            ? sourceNode.strokeStyle
            : "solid",
          radius: safeNumber(sourceNode.radius, 0, 0, 250),
          opacity: safeNumber(sourceNode.opacity, 1, 0.1, 1),
          shadow: !!sourceNode.shadow,
          sketch: !!sourceNode.sketch,
          fontSize: safeNumber(sourceNode.fontSize, 12.5, 6, 96),
          fontFamily: allowedFonts.has(sourceNode.fontFamily)
            ? sourceNode.fontFamily
            : "'Plus Jakarta Sans', sans-serif",
          bold: !!sourceNode.bold,
          italic: !!sourceNode.italic,
          underline: !!sourceNode.underline,
          textAlign: ["left", "center", "right"].includes(sourceNode.textAlign)
            ? sourceNode.textAlign
            : "center",
          textColor: safeColor(sourceNode.textColor, "#0f172a"),
        };
      });
      const usedEdgeIds = new Set();
      const nodeIds = new Set(nodes.map((node) => node.id));
      const edges = sourcePage.edges
        .map((sourceEdge, edgeIndex) => {
          if (
            !sourceEdge ||
            typeof sourceEdge !== "object" ||
            Array.isArray(sourceEdge)
          )
            return null;
          const source =
            idMap.get(String(sourceEdge.source || "")) || sourceEdge.source;
          const target =
            idMap.get(String(sourceEdge.target || "")) || sourceEdge.target;
          if (!nodeIds.has(source) || !nodeIds.has(target)) return null;
          return {
            id: safeId(
              sourceEdge.id,
              `edge_${pageIndex + 1}_${edgeIndex + 1}`,
              usedEdgeIds,
            ),
            source,
            sourcePort: ["n", "s", "e", "w"].includes(sourceEdge.sourcePort)
              ? sourceEdge.sourcePort
              : "s",
            target,
            targetPort: ["n", "s", "e", "w"].includes(sourceEdge.targetPort)
              ? sourceEdge.targetPort
              : "n",
            label: safeText(sourceEdge.label, "", 500),
            routing: ["orthogonal", "straight", "curved"].includes(
              sourceEdge.routing,
            )
              ? sourceEdge.routing
              : "orthogonal",
            arrow: ["arrow", "both", "none", "erd-1n", "erd-11"].includes(
              sourceEdge.arrow,
            )
              ? sourceEdge.arrow
              : "arrow",
            stroke: safeColor(sourceEdge.stroke, "#475569"),
            strokeWidth: safeNumber(sourceEdge.strokeWidth, 1.8, 0.2, 20),
            strokeStyle: ["solid", "dashed", "dotted"].includes(
              sourceEdge.strokeStyle,
            )
              ? sourceEdge.strokeStyle
              : "solid",
            erdRelationKey:
              safeText(sourceEdge.erdRelationKey, "", 300) || null,
            erdColumnName:
              safeText(sourceEdge.erdColumnName, "", 128) || null,
          };
        })
        .filter(Boolean);
      nodes
        .filter((node) => node.type === "erd_table")
        .forEach((child) => {
          (child.columns || [])
            .filter((column) => column.fk && column.refTable)
            .forEach((column) => {
              const parent = nodes.find(
                (node) =>
                  node.type === "erd_table" &&
                  node.id !== child.id &&
                  node.tableName.toLowerCase() ===
                    String(column.refTable).toLowerCase() &&
                  String(node.schemaName || "").toLowerCase() ===
                    String(column.refSchema || child.schemaName || "").toLowerCase(),
              );
              if (!parent) return;
              const legacy = edges.find(
                (edge) =>
                  edge.source === parent.id &&
                  edge.target === child.id &&
                  edge.label === column.name,
              );
              if (legacy) {
                legacy.erdRelationKey = `${parent.id}:${child.id}:${column.name}`;
                legacy.erdColumnName = column.name;
              }
            });
        });
      return {
        id: safeId(sourcePage.id, `page_${pageIndex + 1}`, usedPageIds),
        name: safeText(sourcePage.name, `Halaman ${pageIndex + 1}`, 120),
        panX: safeNumber(sourcePage.panX, 30, -100000, 100000),
        panY: safeNumber(sourcePage.panY, 20, -100000, 100000),
        zoom: safeNumber(sourcePage.zoom, 1, 0.25, 3),
        nodes,
        edges,
      };
    });
    return {
      title: safeText(input.title, "Diagram_Impor", 160),
      pages: cleanPages,
      activePageIdx: Math.max(
        0,
        Math.min(
          cleanPages.length - 1,
          Math.floor(
            safeNumber(input.activePageIdx, 0, 0, cleanPages.length - 1),
          ),
        ),
      ),
      darkMode: !!input.darkMode,
      viewPreferences: {
        showGrid: typeof input.viewPreferences?.showGrid === "boolean" ? input.viewPreferences.showGrid : true,
        snapToGrid: typeof input.viewPreferences?.snapToGrid === "boolean" ? input.viewPreferences.snapToGrid : true,
        smartGuides: typeof input.viewPreferences?.smartGuides === "boolean" ? input.viewPreferences.smartGuides : true,
        sketchMode: typeof input.viewPreferences?.sketchMode === "boolean" ? input.viewPreferences.sketchMode : false,
      },
    };
  }

  function initWorkspace() {
    applySavedDrawerSizes();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.pages) && saved.pages.length > 0) {
        const normalized = normalizeProject(saved);
        state.title = normalized.title || "ERD_Sistem_E_Commerce";
        state.pages = normalized.pages;
        state.pages.forEach(syncERDRelationships);
        state.activePageIdx = normalized.activePageIdx;
        state.darkMode = normalized.darkMode;
        const savedPreferences = saved.viewPreferences || {};
        state.showGrid = typeof savedPreferences.showGrid === "boolean" ? savedPreferences.showGrid : true;
        state.snapToGrid = typeof savedPreferences.snapToGrid === "boolean" ? savedPreferences.snapToGrid : true;
        state.smartGuides = typeof savedPreferences.smartGuides === "boolean" ? savedPreferences.smartGuides : true;
        state.sketchMode = typeof savedPreferences.sketchMode === "boolean" ? savedPreferences.sketchMode : false;
        document.documentElement.dataset.theme = state.darkMode
          ? "dark"
          : "light";
        document.getElementById("doc-title-input").value = state.title;
        if (state.darkMode) {
          document.body.classList.add("dark-mode");
          document
            .getElementById("theme-icon")
            .setAttribute("data-lucide", "sun");
        }
        pushHistory();
        return;
      }
    } catch (e) {
      storageLoadBlocked = true;
      let recoverySaved = false;
      try {
        const damagedProject = localStorage.getItem(STORAGE_KEY);
        if (damagedProject) {
          localStorage.setItem(`${STORAGE_KEY}_recovery`, damagedProject);
          recoverySaved = true;
        }
      } catch (backupError) {}
      // Once the original has a separate recovery copy, the new workspace can autosave safely.
      if (recoverySaved) storageLoadBlocked = false;
      showToast(
        recoverySaved
          ? "Proyek tersimpan tidak dapat dimuat. Salinan pemulihan dibuat dan ruang kerja baru siap digunakan."
          : "Proyek tersimpan tidak dapat dimuat dan tidak berhasil dicadangkan. Data lama tidak ditimpa; ekspor JSON setelah pemulihan manual.",
        "alert-circle",
      );
    }

    loadTemplate("erd_ecommerce", true);
  }

  function loadTemplate(tplKey, resetAll = false) {
    const data = getTemplateContent(tplKey);
    const pageObj = {
      id: "pg_" + Date.now(),
      name: "Halaman 1",
      panX: 30,
      panY: 20,
      zoom: 1,
      nodes: data.nodes,
      edges: data.edges,
    };

    if (resetAll || state.pages.length === 0) {
      state.title = data.title;
      document.getElementById("doc-title-input").value = state.title;
      state.pages = [pageObj];
      state.activePageIdx = 0;
    } else {
      const pg = curPage();
      pg.nodes = data.nodes;
      pg.edges = data.edges;
      pg.panX = 30;
      pg.panY = 20;
      pg.zoom = 1;
    }

    state.selectedNodeIds = [];
    state.selectedEdgeId = null;
    pushHistory();
    renderAll();
  }

  function persistState() {
    if (storageLoadBlocked) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          title: state.title,
          pages: state.pages,
          activePageIdx: state.activePageIdx,
          darkMode: state.darkMode,
          viewPreferences: {
            showGrid: state.showGrid,
            snapToGrid: state.snapToGrid,
            smartGuides: state.smartGuides,
            sketchMode: state.sketchMode,
          },
        }),
      );
    } catch (e) {
      if (!storageErrorNotified) {
        storageErrorNotified = true;
        showToast(
          "Penyimpanan lokal tidak tersedia atau ruang penyimpanan penuh.",
          "alert-circle",
        );
      }
    }
  }

  function loadScratchpad() {
    try {
      const saved = JSON.parse(localStorage.getItem(SCRATCH_KEY));
      if (!Array.isArray(saved)) return [];
      return saved
        .filter(
          (item) => item && typeof item === "object" && !Array.isArray(item),
        )
        .map((item, index) => {
          try {
            const normalized = normalizeProject({
              title: "Scratchpad",
              pages: [{ name: "Scratchpad", nodes: [item], edges: [] }],
            });
            const node = normalized.pages[0].nodes[0];
            node.label = String(
              item.label ||
                item.tableName ||
                item.text ||
                item.type ||
                `Bentuk ${index + 1}`,
            ).slice(0, 80);
            return node;
          } catch (error) {
            return null;
          }
        })
        .filter(Boolean);
    } catch (e) {
      return [];
    }
  }

  function saveScratchpad() {
    try {
      localStorage.setItem(SCRATCH_KEY, JSON.stringify(scratchpadItems));
    } catch (e) {
      showToast(
        "Scratchpad tidak dapat disimpan. Periksa ruang penyimpanan browser.",
        "alert-circle",
      );
    }
  }

  // --- 6. UNDO / REDO ---
  function pushHistory() {
    const snap = JSON.stringify({
      title: state.title,
      pages: state.pages,
      activePageIdx: state.activePageIdx,
    });
    if (state.history[state.historyIdx] === snap) return;
    state.history = state.history.slice(0, state.historyIdx + 1);
    state.history.push(snap);
    if (state.history.length > 45) state.history.shift();
    state.historyIdx = state.history.length - 1;
    updateUndoRedoUI();
    persistState();
  }

  function undo() {
    if (state.historyIdx <= 0) return;
    state.historyIdx--;
    const snap = JSON.parse(state.history[state.historyIdx]);
    state.title = snap.title || state.title;
    document.getElementById("doc-title-input").value = state.title;
    state.pages = snap.pages;
    state.activePageIdx = snap.activePageIdx;
    state.selectedNodeIds = [];
    state.selectedEdgeId = null;
    updateUndoRedoUI();
    persistState();
    renderAll();
  }

  function redo() {
    if (state.historyIdx >= state.history.length - 1) return;
    state.historyIdx++;
    const snap = JSON.parse(state.history[state.historyIdx]);
    state.title = snap.title || state.title;
    document.getElementById("doc-title-input").value = state.title;
    state.pages = snap.pages;
    state.activePageIdx = snap.activePageIdx;
    state.selectedNodeIds = [];
    state.selectedEdgeId = null;
    updateUndoRedoUI();
    persistState();
    renderAll();
  }

  function updateUndoRedoUI() {
    document.getElementById("tb-undo").disabled = state.historyIdx <= 0;
    document.getElementById("tb-redo").disabled =
      state.historyIdx >= state.history.length - 1;
  }

  // --- 7. RENDERING BENTUK SVG & TABEL ERD ---
  function escXML(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderShapeSVG(node, isThumb = false) {
    const { w, h, fill, stroke } = node;
    const sw = isThumb ? 1.8 : node.strokeWidth;
    const dash =
      !isThumb && node.strokeStyle === "dashed"
        ? "6,4"
        : !isThumb && node.strokeStyle === "dotted"
          ? "2,3"
          : "none";
    const common = `fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="${dash}"`;

    if (node.type === "erd_table") {
      if (isThumb) {
        return `
          <rect x="0" y="0" width="${w}" height="${h}" rx="4" fill="#ffffff" stroke="#2563eb" stroke-width="1.8" />
          <rect x="0" y="0" width="${w}" height="10" rx="3" fill="#2563eb" />
          <line x1="0" y1="20" x2="${w}" y2="20" stroke="#cbd5e1" stroke-width="1" />
          <line x1="0" y1="28" x2="${w}" y2="28" stroke="#cbd5e1" stroke-width="1" />
        `;
      }

      const hdrH = 34;
      const rowH = 24;
      const hdrCol = node.headerColor || node.stroke || "#2563eb";
      const bgMain = state.darkMode ? "#131c31" : "#ffffff";
      const bgAlt = state.darkMode ? "#0f172a" : "#f8fafc";
      const txtCol = state.darkMode ? "#f1f5f9" : "#0f172a";
      const mutedCol = state.darkMode ? "#94a3b8" : "#64748b";
      const lineCol = state.darkMode ? "#1e293b" : "#e2e8f0";

      let rowsSVG = "";
      (node.columns || []).forEach((col, i) => {
        const ry = hdrH + i * rowH;
        const rowBg = i % 2 === 1 ? bgAlt : bgMain;
        let badge = "";
        let nameX = 12;

        if (col.pk) {
          badge = `<rect x="8" y="${ry + 5}" width="22" height="14" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="0.9" />
                   <text x="19" y="${ry + 15}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#b45309">PK</text>`;
          nameX = 36;
        } else if (col.fk) {
          badge = `<rect x="8" y="${ry + 5}" width="22" height="14" rx="3" fill="#dbeafe" stroke="#2563eb" stroke-width="0.9" />
                   <text x="19" y="${ry + 15}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1d4ed8">FK</text>`;
          nameX = 36;
        } else if (col.uq) {
          badge = `<rect x="8" y="${ry + 5}" width="22" height="14" rx="3" fill="#f3e8ff" stroke="#9333ea" stroke-width="0.9" />
                   <text x="19" y="${ry + 15}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#7e22ce">UQ</text>`;
          nameX = 36;
        }

        const nnMark = col.nn ? " *" : "";
        rowsSVG += `
          <rect x="1" y="${ry}" width="${w - 2}" height="${rowH}" fill="${rowBg}" />
          <line x1="0" y1="${ry}" x2="${w}" y2="${ry}" stroke="${lineCol}" stroke-width="1" />
          ${badge}
          <text x="${nameX}" y="${ry + 16}" font-size="11.5" font-weight="${col.pk ? "700" : "500"}" fill="${txtCol}">${escXML(col.name)}${nnMark}</text>
          <text x="${w - 10}" y="${ry + 16}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="10" fill="${mutedCol}">${escXML(col.type)}</text>
        `;
      });

      return `
        <rect x="0" y="0" width="${w}" height="${h}" rx="8" ry="8" fill="${bgMain}" stroke="${hdrCol}" stroke-width="1.8" />
        <path d="M 0,8 Q 0,0 8,0 L ${w - 8},0 Q ${w},0 ${w},8 L ${w},${hdrH} L 0,${hdrH} Z" fill="${hdrCol}" />
        <g transform="translate(11, 10)" stroke="#ffffff" stroke-width="2" fill="none">
          <ellipse cx="7" cy="3" rx="6" ry="2.5" />
          <path d="M 1 3 v 8 c 0 1.4 2.7 2.5 6 2.5 s 6 -1.1 6 -2.5 V 3" />
        </g>
        <text x="30" y="22" font-size="12.5" font-weight="700" fill="#ffffff">${escXML(node.tableName || node.text)}</text>
        ${rowsSVG}
        <rect x="0" y="0" width="${w}" height="${h}" rx="8" ry="8" fill="none" stroke="${hdrCol}" stroke-width="1.8" />
      `;
    }

    switch (node.type) {
      case "roundrect": {
        const r = isThumb ? 6 : node.radius || 12;
        return `<rect x="0" y="0" width="${w}" height="${h}" rx="${r}" ry="${r}" ${common} />`;
      }
      case "terminator":
        return `<rect x="0" y="0" width="${w}" height="${h}" rx="${h / 2}" ry="${h / 2}" ${common} />`;
      case "ellipse":
        return `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" ${common} />`;
      case "diamond":
        return `<polygon points="${w / 2},0 ${w},${h / 2} ${w / 2},${h} 0,${h / 2}" ${common} />`;
      case "triangle":
        return `<polygon points="${w / 2},0 ${w},${h} 0,${h}" ${common} />`;
      case "hexagon": {
        const dx = Math.min(22, w * 0.2);
        return `<polygon points="${dx},0 ${w - dx},0 ${w},${h / 2} ${w - dx},${h} ${dx},${h} 0,${h / 2}" ${common} />`;
      }
      case "parallelogram": {
        const sk = Math.min(20, w * 0.16);
        return `<polygon points="${sk},0 ${w},0 ${w - sk},${h} 0,${h}" ${common} />`;
      }
      case "cylinder": {
        const ry = Math.min(14, h * 0.16);
        return `
          <path d="M 0,${ry} L 0,${h - ry} A ${w / 2} ${ry} 0 0 0 ${w},${h - ry} L ${w},${ry} Z" ${common} />
          <ellipse cx="${w / 2}" cy="${ry}" rx="${w / 2}" ry="${ry}" ${common} />
        `;
      }
      case "cloud":
        return `<path d="M ${w * 0.25},${h * 0.85} C ${w * 0.05},${h * 0.85} 0,${h * 0.65} ${w * 0.12},${h * 0.5} C ${w * 0.08},${h * 0.25} ${w * 0.3},${h * 0.1} ${w * 0.48},${h * 0.22} C ${w * 0.6},${h * 0.06} ${w * 0.88},${h * 0.14} ${w * 0.86},${h * 0.42} C ${w * 1.02},${h * 0.48} ${w * 0.98},${h * 0.85} ${w * 0.76},${h * 0.85} Z" ${common} />`;
      case "document":
        return `<path d="M 0,0 L ${w},0 L ${w},${h * 0.82} Q ${w * 0.75},${h * 0.66} ${w * 0.5},${h * 0.84} Q ${w * 0.25},${h * 1.02} 0,${h * 0.84} Z" ${common} />`;
      case "sticky": {
        const f = 15;
        return `
          <polygon points="0,0 ${w - f},0 ${w},${f} ${w},${h} 0,${h}" ${common} />
          <polyline points="${w - f},0 ${w - f},${f} ${w},${f}" fill="none" stroke="${stroke}" stroke-width="${sw}" />
        `;
      }
      case "subprocess": {
        const ins = Math.min(14, w * 0.12);
        return `
          <rect x="0" y="0" width="${w}" height="${h}" ${common} />
          <line x1="${ins}" y1="0" x2="${ins}" y2="${h}" stroke="${stroke}" stroke-width="${sw}" />
          <line x1="${w - ins}" y1="0" x2="${w - ins}" y2="${h}" stroke="${stroke}" stroke-width="${sw}" />
        `;
      }
      case "delay":
        return `<path d="M 0,0 L ${w * 0.65},0 A ${w * 0.35} ${h / 2} 0 0 1 ${w * 0.65},${h} L 0,${h} Z" ${common} />`;
      case "offpage":
        return `<polygon points="0,0 ${w},0 ${w},${h * 0.68} ${w / 2},${h} 0,${h * 0.68}" ${common} />`;
      case "uml_class":
      case "uml_interface": {
        const hh = Math.min(28, h * 0.3);
        return `
          <rect x="0" y="0" width="${w}" height="${h}" ${common} />
          <line x1="0" y1="${hh}" x2="${w}" y2="${hh}" stroke="${stroke}" stroke-width="${sw}" />
        `;
      }
      case "uml_package": {
        const tabW = w * 0.42;
        const tabH = 14;
        return `
          <rect x="0" y="0" width="${tabW}" height="${tabH}" ${common} />
          <rect x="0" y="${tabH}" width="${w}" height="${h - tabH}" ${common} />
        `;
      }
      case "uml_component":
        return `
          <rect x="10" y="0" width="${w - 10}" height="${h}" ${common} />
          <rect x="0" y="${h * 0.22}" width="20" height="10" ${common} />
          <rect x="0" y="${h * 0.62}" width="20" height="10" ${common} />
        `;
      case "actor": {
        const cx = w / 2;
        const r = Math.min(12, w * 0.22);
        return `
          <circle cx="${cx}" cy="${r + 2}" r="${r}" ${common} />
          <line x1="${cx}" y1="${r * 2 + 2}" x2="${cx}" y2="${h * 0.62}" stroke="${stroke}" stroke-width="${sw + 0.5}" />
          <line x1="${cx - w * 0.35}" y1="${h * 0.38}" x2="${cx + w * 0.35}" y2="${h * 0.38}" stroke="${stroke}" stroke-width="${sw + 0.5}" />
          <line x1="${cx}" y1="${h * 0.62}" x2="${cx - w * 0.3}" y2="${h * 0.84}" stroke="${stroke}" stroke-width="${sw + 0.5}" />
          <line x1="${cx}" y1="${h * 0.62}" x2="${cx + w * 0.3}" y2="${h * 0.84}" stroke="${stroke}" stroke-width="${sw + 0.5}" />
        `;
      }
      case "server":
        return `
          <rect x="0" y="0" width="${w}" height="${h}" rx="6" ${common} />
          <line x1="8" y1="${h * 0.33}" x2="${w - 8}" y2="${h * 0.33}" stroke="${stroke}" stroke-width="${sw}" />
          <line x1="8" y1="${h * 0.66}" x2="${w - 8}" y2="${h * 0.66}" stroke="${stroke}" stroke-width="${sw}" />
          <circle cx="14" cy="${h * 0.17}" r="2.5" fill="${stroke}" />
          <circle cx="14" cy="${h * 0.5}" r="2.5" fill="${stroke}" />
        `;
      case "router":
        return `
          <ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" ${common} />
          <line x1="${w * 0.28}" y1="${h * 0.32}" x2="${w * 0.72}" y2="${h * 0.68}" stroke="${stroke}" stroke-width="${sw}" />
          <line x1="${w * 0.72}" y1="${h * 0.32}" x2="${w * 0.28}" y2="${h * 0.68}" stroke="${stroke}" stroke-width="${sw}" />
        `;
      case "firewall":
        return `
          <rect x="0" y="0" width="${w}" height="${h}" rx="4" ${common} />
          <line x1="0" y1="${h * 0.33}" x2="${w}" y2="${h * 0.33}" stroke="${stroke}" stroke-width="1.2" />
          <line x1="0" y1="${h * 0.66}" x2="${w}" y2="${h * 0.66}" stroke="${stroke}" stroke-width="1.2" />
          <line x1="${w * 0.5}" y1="0" x2="${w * 0.5}" y2="${h * 0.33}" stroke="${stroke}" stroke-width="1.2" />
          <line x1="${w * 0.25}" y1="${h * 0.33}" x2="${w * 0.25}" y2="${h * 0.66}" stroke="${stroke}" stroke-width="1.2" />
          <line x1="${w * 0.75}" y1="${h * 0.33}" x2="${w * 0.75}" y2="${h * 0.66}" stroke="${stroke}" stroke-width="1.2" />
        `;
      case "desktop":
        return `
          <rect x="0" y="0" width="${w}" height="${h * 0.76}" rx="5" ${common} />
          <line x1="${w * 0.35}" y1="${h}" x2="${w * 0.65}" y2="${h}" stroke="${stroke}" stroke-width="${sw + 0.5}" />
          <line x1="${w * 0.5}" y1="${h * 0.76}" x2="${w * 0.5}" y2="${h}" stroke="${stroke}" stroke-width="${sw + 0.5}" />
        `;
      case "mobile":
        return `
          <rect x="0" y="0" width="${w}" height="${h}" rx="10" ${common} />
          <circle cx="${w / 2}" cy="${h - 9}" r="3" fill="${stroke}" />
        `;
      case "text":
        return `<rect x="0" y="0" width="${w}" height="${h}" fill="transparent" stroke="${isThumb ? "#94a3b8" : node.stroke}" stroke-dasharray="${isThumb ? "2,2" : dash}" stroke-width="${isThumb ? 1 : sw}" />`;
      default: {
        const r = isThumb ? 2 : node.radius || 0;
        return `<rect x="0" y="0" width="${w}" height="${h}" rx="${r}" ry="${r}" ${common} />`;
      }
    }
  }

  // --- 8. RENDER PANEL KIRI (PUSTAKA BENTUK & SCRATCHPAD) ---
  function renderLeftDrawer() {
    const pillsWrap = document.getElementById("category-pills");
    const tabs = [
      { id: "all", label: "Semua", icon: "layout-grid" },
      { id: "general", label: "Umum", icon: "shapes" },
      { id: "flowchart", label: "Flowchart", icon: "git-branch" },
      { id: "uml", label: "UML & DB", icon: "database" },
      {
        id: "scratch",
        label: `Scratchpad (${scratchpadItems.length})`,
        icon: "bookmark",
      },
    ];

    pillsWrap.innerHTML = tabs
      .map(
        (
          t,
        ) => `<button class="cat-tab ${state.activeCategory === t.id ? "active" : ""}" data-cat="${t.id}">
          <i data-lucide="${t.icon}" class="icon-xs"></i>
          <span>${t.label}</span>
        </button>`,
      )
      .join("");

    pillsWrap.querySelectorAll(".cat-tab").forEach((btn) => {
      btn.onclick = () => {
        state.activeCategory = btn.dataset.cat;
        renderLeftDrawer();
      };
    });

    const scrollBox = document.getElementById("shape-library-scroll");
    const searchInp = document.getElementById("shape-search-input");
    const q = searchInp.value.trim().toLowerCase();
    document.getElementById("btn-clear-search").style.display = q
      ? "flex"
      : "none";

    scrollBox.innerHTML = "";

    if (state.activeCategory === "scratch") {
      const saveBar = document.createElement("div");
      saveBar.style.marginBottom = "10px";
      saveBar.innerHTML = `
        <button id="btn-save-to-scratch" class="btn btn-outline" style="width:100%; border-style:dashed; color:var(--accent);">
          <i data-lucide="plus-circle"></i>
          <span>Simpan Pilihan ke Scratchpad</span>
        </button>
      `;
      saveBar.querySelector("#btn-save-to-scratch").onclick =
        saveSelectionToScratchpad;
      scrollBox.appendChild(saveBar);
    }

    const grid = document.createElement("div");
    grid.className = "shape-grid";

    let pool = [];
    if (state.activeCategory === "scratch") {
      pool = scratchpadItems;
    } else {
      SHAPE_CATEGORIES.forEach((cat) => {
        if (state.activeCategory === "all" || state.activeCategory === cat.id) {
          pool = pool.concat(cat.items);
        }
      });
    }

    const filtered = pool.filter((item) => {
      const label = String(
        item.label || item.tableName || item.text || item.type || "Bentuk",
      );
      item.label = label;
      return !q || label.toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      scrollBox.insertAdjacentHTML(
        "beforeend",
        `<div style="text-align:center; padding:24px 10px; color:var(--text-muted); font-size:12px;">
          ${state.activeCategory === "scratch" ? "Belum ada bentuk tersimpan di Scratchpad." : "Tidak ada bentuk yang cocok."}
        </div>`,
      );
      refreshIcons();
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement("div");
      card.className = "shape-card";
      card.draggable = true;
      card.title = `${item.label} — Klik atau tarik ke kanvas`;

      const previewNode = {
        ...item,
        w: 48,
        h: 36,
        fill: item.fill === "transparent" ? "#ffffff" : item.fill,
        stroke: item.stroke === "transparent" ? "#64748b" : item.stroke,
      };

      card.innerHTML = `
        ${state.activeCategory === "scratch" ? `<button class="scratch-del-btn" title="Hapus dari Scratchpad"><i data-lucide="x" class="icon-xs"></i></button>` : ""}
        <svg class="shape-preview" viewBox="-3 -3 54 42">${renderShapeSVG(previewNode, true)}</svg>
        <span class="shape-lbl">${escXML(item.label)}</span>
      `;

      if (state.activeCategory === "scratch") {
        card.querySelector(".scratch-del-btn").onclick = (e) => {
          e.stopPropagation();
          const scratchIndex = scratchpadItems.findIndex(
            (savedItem) => savedItem === item,
          );
          if (scratchIndex < 0) return;
          scratchpadItems.splice(scratchIndex, 1);
          saveScratchpad();
          renderLeftDrawer();
          showToast("Item dihapus dari Scratchpad", "trash-2");
        };
      }

      card.onclick = () => {
        const pg = curPage();
        const stageRect = document
          .getElementById("canvas-stage")
          .getBoundingClientRect();
        const cx = (stageRect.width / 2 - pg.panX) / pg.zoom - item.w / 2;
        const cy = (stageRect.height / 2 - pg.panY) / pg.zoom - item.h / 2;
        addShapeToCanvas(item, cx, cy);
        closeMobileDrawers();
      };

      card.ondragstart = (e) => {
        e.dataTransfer.setData("application/json", JSON.stringify(item));
      };

      grid.appendChild(card);
    });

    scrollBox.appendChild(grid);
    refreshIcons();
  }

  function saveSelectionToScratchpad() {
    if (state.selectedNodeIds.length === 0) {
      showToast("Pilih 1 bentuk di kanvas terlebih dahulu.", "alert-circle");
      return;
    }
    const n = curPage().nodes.find(
      (item) => item.id === state.selectedNodeIds[0],
    );
    if (!n) return;
    if (scratchpadItems.length >= LIMITS.scratchpadItems) {
      showToast(`Scratchpad maksimal ${LIMITS.scratchpadItems} item.`, "alert-circle");
      return;
    }
    scratchpadItems.push({
      ...JSON.parse(JSON.stringify(n)),
      id: `scratch_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      label: String(n.tableName || n.text || n.type).slice(0, 14),
    });
    saveScratchpad();
    renderLeftDrawer();
    showToast("Tersimpan ke Scratchpad Pribadi!", "bookmark-check");
  }

  function addShapeToCanvas(tpl, rawX, rawY) {
    const pg = curPage();
    if (pg.nodes.length >= LIMITS.nodesPerPage) {
      showToast(`Maksimal ${LIMITS.nodesPerPage} objek per halaman.`, "alert-circle");
      return null;
    }
    const x = state.snapToGrid
      ? Math.round(rawX / state.gridSize) * state.gridSize
      : Math.round(rawX);
    const y = state.snapToGrid
      ? Math.round(rawY / state.gridSize) * state.gridSize
      : Math.round(rawY);

    const node = createDefaultNode({
      ...tpl,
      id: undefined,
      x,
      y,
      sketch: state.sketchMode,
      text: tpl.text !== undefined ? tpl.text : tpl.label,
    });

    pg.nodes.push(node);
    state.selectedNodeIds = [node.id];
    state.selectedEdgeId = null;
    pushHistory();
    renderAll();
    return node;
  }

  // --- 9. RENDERING KANVAS INFINITE SVG & KONEKTOR ---
  const svgEl = document.getElementById("diagram-svg");
  const viewportG = document.getElementById("viewport-group");
  const edgesLayer = document.getElementById("layer-edges");
  const nodesLayer = document.getElementById("layer-nodes");
  const guidesLayer = document.getElementById("layer-guides");
  const overlayLayer = document.getElementById("layer-overlay");

  let hoveredNodeId = null;

  function getNearestPort(node, point) {
    return ["n", "s", "e", "w"]
      .map((port) => ({ port, point: getPortPoint(node, port) }))
      .sort(
        (a, b) =>
          Math.hypot(a.point.x - point.x, a.point.y - point.y) -
          Math.hypot(b.point.x - point.x, b.point.y - point.y),
      )[0].port;
  }

  function getPortPoint(node, port) {
    if (port === "n")
      return { x: node.x + node.w / 2, y: node.y, dx: 0, dy: -1 };
    if (port === "s")
      return { x: node.x + node.w / 2, y: node.y + node.h, dx: 0, dy: 1 };
    if (port === "e")
      return { x: node.x + node.w, y: node.y + node.h / 2, dx: 1, dy: 0 };
    return { x: node.x, y: node.y + node.h / 2, dx: -1, dy: 0 };
  }

  function computeEdgePath(edge, p1, p2) {
    if (edge.routing === "straight") {
      return {
        d: `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`,
        midX: (p1.x + p2.x) / 2,
        midY: (p1.y + p2.y) / 2,
        endAngle: Math.atan2(p2.y - p1.y, p2.x - p1.x),
        startAngle: Math.atan2(p1.y - p2.y, p1.x - p2.x),
      };
    }

    if (edge.routing === "curved") {
      const dist = Math.max(48, Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.42);
      const c1x = p1.x + p1.dx * dist;
      const c1y = p1.y + p1.dy * dist;
      const c2x = p2.x + p2.dx * dist;
      const c2y = p2.y + p2.dy * dist;
      return {
        d: `M ${p1.x} ${p1.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`,
        midX: 0.125 * p1.x + 0.375 * c1x + 0.375 * c2x + 0.125 * p2.x,
        midY: 0.125 * p1.y + 0.375 * c1y + 0.375 * c2y + 0.125 * p2.y,
        endAngle: Math.atan2(p2.y - c2y, p2.x - c2x),
        startAngle: Math.atan2(p1.y - c1y, p1.x - c1x),
      };
    }

    // Ortogonal siku-siku
    const stub = 26;
    const s1x = p1.x + p1.dx * stub;
    const s1y = p1.y + p1.dy * stub;
    const s2x = p2.x + p2.dx * stub;
    const s2y = p2.y + p2.dy * stub;

    const pts = [
      { x: p1.x, y: p1.y },
      { x: s1x, y: s1y },
    ];
    const h1 = p1.dx !== 0;
    const h2 = p2.dx !== 0;

    if (h1 && h2) {
      const mx = (s1x + s2x) / 2;
      pts.push({ x: mx, y: s1y }, { x: mx, y: s2y });
    } else if (!h1 && !h2) {
      const my = (s1y + s2y) / 2;
      pts.push({ x: s1x, y: my }, { x: s2x, y: my });
    } else if (h1 && !h2) {
      pts.push({ x: s2x, y: s1y });
    } else {
      pts.push({ x: s1x, y: s2y });
    }

    pts.push({ x: s2x, y: s2y }, { x: p2.x, y: p2.y });

    const d = pts
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
      .join(" ");
    const midIdx = Math.floor(pts.length / 2);
    return {
      d,
      midX: (pts[midIdx - 1].x + pts[midIdx].x) / 2,
      midY: (pts[midIdx - 1].y + pts[midIdx].y) / 2,
      endAngle: Math.atan2(p2.y - s2y, p2.x - s2x),
      startAngle: Math.atan2(p1.y - s1y, p1.x - s1x),
    };
  }

  function renderArrowMarkers(edge, p1, p2, geom, color) {
    let out = "";
    const sz = 10;

    if (edge.arrow === "arrow" || edge.arrow === "both") {
      const a1 = geom.endAngle + Math.PI * 0.82;
      const a2 = geom.endAngle - Math.PI * 0.82;
      out += `<polygon points="${p2.x},${p2.y} ${p2.x + Math.cos(a1) * sz},${p2.y + Math.sin(a1) * sz} ${p2.x + Math.cos(a2) * sz},${p2.y + Math.sin(a2) * sz}" fill="${color}" />`;
    }

    if (edge.arrow === "both") {
      const b1 = geom.startAngle + Math.PI * 0.82;
      const b2 = geom.startAngle - Math.PI * 0.82;
      out += `<polygon points="${p1.x},${p1.y} ${p1.x + Math.cos(b1) * sz},${p1.y + Math.sin(b1) * sz} ${p1.x + Math.cos(b2) * sz},${p1.y + Math.sin(b2) * sz}" fill="${color}" />`;
    }

    if (edge.arrow === "erd-1n") {
      const bx = p1.x + p1.dx * 12;
      const by = p1.y + p1.dy * 12;
      const px = -p1.dy * 6;
      const py = p1.dx * 6;
      out += `<line x1="${bx - px}" y1="${by - py}" x2="${bx + px}" y2="${by + py}" stroke="${color}" stroke-width="2" />`;
      out += `<text x="${p1.x + p1.dx * 16 - p1.dy * 11}" y="${p1.y + p1.dy * 16 + p1.dx * 11}" font-size="10.5" font-weight="700" fill="${color}">1</text>`;

      const cx = p2.x + p2.dx * 14;
      const cy = p2.y + p2.dy * 14;
      const cpx = -p2.dy * 7;
      const cpy = p2.dx * 7;
      out += `
        <line x1="${cx}" y1="${cy}" x2="${p2.x + cpx}" y2="${p2.y + cpy}" stroke="${color}" stroke-width="1.8" />
        <line x1="${cx}" y1="${cy}" x2="${p2.x - cpx}" y2="${p2.y - cpy}" stroke="${color}" stroke-width="1.8" />
        <text x="${p2.x + p2.dx * 18 - p2.dy * 11}" y="${p2.y + p2.dy * 18 + p2.dx * 11}" font-size="10.5" font-weight="700" fill="${color}">N</text>
      `;
    }

    if (edge.arrow === "erd-11") {
      const b1x = p1.x + p1.dx * 12;
      const b1y = p1.y + p1.dy * 12;
      const b2x = p2.x + p2.dx * 12;
      const b2y = p2.y + p2.dy * 12;
      out += `
        <line x1="${b1x + p1.dy * 6}" y1="${b1y - p1.dx * 6}" x2="${b1x - p1.dy * 6}" y2="${b1y + p1.dx * 6}" stroke="${color}" stroke-width="2" />
        <line x1="${b2x + p2.dy * 6}" y1="${b2y - p2.dx * 6}" x2="${b2x - p2.dy * 6}" y2="${b2y + p2.dx * 6}" stroke="${color}" stroke-width="2" />
      `;
    }

    return out;
  }

  function wrapSvgText(value, maxChars) {
    const result = [];
    String(value || "")
      .split("\n")
      .forEach((sourceLine) => {
        const words = sourceLine.split(/\s+/).filter(Boolean);
        if (words.length === 0) {
          result.push("");
          return;
        }
        let line = "";
        words.forEach((word) => {
          let remaining = word;
          while (remaining.length > maxChars) {
            if (line) {
              result.push(line);
              line = "";
            }
            result.push(remaining.slice(0, maxChars));
            remaining = remaining.slice(maxChars);
          }
          if (!remaining) return;
          const next = line ? `${line} ${remaining}` : remaining;
          if (line && next.length > maxChars) {
            result.push(line);
            line = remaining;
          } else {
            line = next;
          }
        });
        result.push(line);
      });
    return result;
  }

  function renderCanvas() {
    const pg = curPage();
    if (!pg) return;

    viewportG.setAttribute(
      "transform",
      `translate(${pg.panX}, ${pg.panY}) scale(${pg.zoom})`,
    );

    const dotRect = document.getElementById("dot-grid-rect");
    dotRect.style.display = state.showGrid ? "block" : "none";
    const dotPat = document.getElementById("dot-grid-pattern");
    dotPat.setAttribute(
      "patternTransform",
      `translate(${pg.panX % (20 * pg.zoom)}, ${pg.panY % (20 * pg.zoom)}) scale(${pg.zoom})`,
    );

    // 1. Render Edges. Build an index once so rendering remains linear.
    const nodeById = new Map(pg.nodes.map((node) => [node.id, node]));
    let edgesSVG = "";
    pg.edges.forEach((edge) => {
      const src = nodeById.get(edge.source);
      const tgt = nodeById.get(edge.target);
      if (!src || !tgt) return;

      const p1 = getPortPoint(src, edge.sourcePort);
      const p2 = getPortPoint(tgt, edge.targetPort);
      const geom = computeEdgePath(edge, p1, p2);
      const isSel = state.selectedEdgeId === edge.id;
      const col = isSel ? "#2563eb" : edge.stroke;
      const dash =
        edge.strokeStyle === "dashed"
          ? "6,4"
          : edge.strokeStyle === "dotted"
            ? "2,4"
            : "none";

      edgesSVG += `
        <g class="edge-group" data-edge-id="${edge.id}" style="cursor:pointer;">
          <path d="${geom.d}" fill="none" stroke="transparent" stroke-width="15" />
          <path d="${geom.d}" fill="none" stroke="${col}" stroke-width="${isSel ? edge.strokeWidth + 1.2 : edge.strokeWidth}" stroke-dasharray="${dash}" />
          ${renderArrowMarkers(edge, p1, p2, geom, col)}
          ${
            edge.label
              ? `
            <rect x="${geom.midX - edge.label.length * 3.6 - 7}" y="${geom.midY - 10}" width="${edge.label.length * 7.2 + 14}" height="20" rx="5" fill="var(--bg-surface)" stroke="${col}" stroke-width="1" />
            <text x="${geom.midX}" y="${geom.midY + 3.8}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-primary)">${escXML(edge.label)}</text>
          `
              : ""
          }
        </g>
      `;
    });
    edgesLayer.innerHTML = edgesSVG;

    // 2. Render Nodes
    let nodesSVG = "";
    pg.nodes.forEach((node) => {
      const filters = [];
      if (node.shadow) filters.push("url(#node-drop-shadow)");
      if (node.sketch || state.sketchMode) filters.push("url(#sketch-filter)");
      const filterId =
        filters.length > 1
          ? "url(#node-sketch-shadow-filter)"
          : filters[0] || "";
      const filterAttr = filterId ? `filter="${filterId}"` : "";

      let labelSVG = "";
      if (node.type !== "erd_table") {
        const maxChars = Math.max(
          4,
          Math.floor((node.w - 18) / (node.fontSize * 0.56)),
        );
        const lines = wrapSvgText(node.text || "", maxChars);
        const lh = node.fontSize * 1.26;
        const totalH = lines.length * lh;
        let startY = node.y + node.h / 2 - totalH / 2 + node.fontSize * 0.85;
        if (node.type === "actor") startY = node.y + node.h + 14;

        const tx =
          node.textAlign === "left"
            ? node.x + 9
            : node.textAlign === "right"
              ? node.x + node.w - 9
              : node.x + node.w / 2;
        const anchor =
          node.textAlign === "left"
            ? "start"
            : node.textAlign === "right"
              ? "end"
              : "middle";
        const tspans = lines
          .map(
            (ln, i) =>
              `<tspan x="${tx}" dy="${i === 0 ? 0 : lh}">${escXML(ln)}</tspan>`,
          )
          .join("");

        labelSVG = `
          <text x="${tx}" y="${startY}" text-anchor="${anchor}"
            font-family="${node.fontFamily}" font-size="${node.fontSize}"
            font-weight="${node.bold ? "700" : "500"}"
            font-style="${node.italic ? "italic" : "normal"}"
            text-decoration="${node.underline ? "underline" : "none"}"
            fill="${node.textColor}" style="pointer-events:none;">
            ${tspans}
          </text>
        `;
      }

      nodesSVG += `
        <g class="node-group" data-node-id="${node.id}" opacity="${node.opacity}" style="cursor:move;">
          <g transform="translate(${node.x}, ${node.y})" ${filterAttr}>
            ${renderShapeSVG(node, false)}
          </g>
          ${labelSVG}
        </g>
      `;
    });
    nodesLayer.innerHTML = nodesSVG;

    // 3. Render Ports, Selection Box, & 8 Resize Handles
    let ovSVG = "";
    const portNodeIds = new Set(state.selectedNodeIds);
    if (hoveredNodeId) portNodeIds.add(hoveredNodeId);

    portNodeIds.forEach((nid) => {
      const n = nodeById.get(nid);
      if (!n) return;
      ["n", "s", "e", "w"].forEach((pk) => {
        const pt = getPortPoint(n, pk);
        ovSVG += `
          <circle class="conn-port" data-node-id="${n.id}" data-port="${pk}"
            cx="${pt.x}" cy="${pt.y}" r="5.5" fill="#ffffff" stroke="#2563eb" stroke-width="2" style="cursor:crosshair;" />
        `;
      });
    });

    state.selectedNodeIds.forEach((nid) => {
      const n = nodeById.get(nid);
      if (!n) return;
      ovSVG += `
        <rect x="${n.x - 2}" y="${n.y - 2}" width="${n.w + 4}" height="${n.h + 4}"
          fill="none" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4,2" style="pointer-events:none;" />
      `;
      if (state.selectedNodeIds.length === 1) {
        const handles = [
          { k: "nw", x: n.x, y: n.y, c: "nwse-resize" },
          { k: "n", x: n.x + n.w / 2, y: n.y, c: "ns-resize" },
          { k: "ne", x: n.x + n.w, y: n.y, c: "nesw-resize" },
          { k: "e", x: n.x + n.w, y: n.y + n.h / 2, c: "ew-resize" },
          { k: "se", x: n.x + n.w, y: n.y + n.h, c: "nwse-resize" },
          { k: "s", x: n.x + n.w / 2, y: n.y + n.h, c: "ns-resize" },
          { k: "sw", x: n.x, y: n.y + n.h, c: "nesw-resize" },
          { k: "w", x: n.x, y: n.y + n.h / 2, c: "ew-resize" },
        ];
        handles.forEach((h) => {
          ovSVG += `
            <rect class="resize-handle" data-node-id="${n.id}" data-handle="${h.k}"
              x="${h.x - 4.5}" y="${h.y - 4.5}" width="9" height="9" rx="2"
              fill="#2563eb" stroke="#ffffff" stroke-width="1.5" style="cursor:${h.c};" />
          `;
        });
      }
    });

    overlayLayer.innerHTML = ovSVG;

    // Update Status Bar
    const selLabel =
      state.selectedNodeIds.length > 0
        ? `${state.selectedNodeIds.length} objek terpilih`
        : state.selectedEdgeId
          ? "1 konektor terpilih"
          : `${pg.nodes.length} objek`;
    document.getElementById("status-selection").textContent = selLabel;
    document.getElementById("status-zoom").textContent =
      Math.round(pg.zoom * 100) + "%";
  }

  // --- 10. INTERAKSI KANVAS (MOUSE + TOUCH SUPPORT) ---
  const interact = {
    mode: null,
    startX: 0,
    startY: 0,
    panX0: 0,
    panY0: 0,
    snapshots: {},
    resizeId: null,
    resizeDir: null,
    connSrcId: null,
    connSrcPort: null,
    marqueeOrigin: null,
  };

  function clientToCanvas(clientX, clientY) {
    const rect = svgEl.getBoundingClientRect();
    const pg = curPage();
    return {
      x: (clientX - rect.left - pg.panX) / pg.zoom,
      y: (clientY - rect.top - pg.panY) / pg.zoom,
    };
  }

  const stageEl = document.getElementById("canvas-stage");
  stageEl.ondragover = (e) => e.preventDefault();
  stageEl.ondrop = (e) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("application/json");
    if (!raw) return;
    try {
      const item = JSON.parse(raw);
      if (
        !item ||
        typeof item !== "object" ||
        !Number.isFinite(Number(item.w)) ||
        !Number.isFinite(Number(item.h))
      )
        throw new Error("Bentuk tidak valid");
      const pt = clientToCanvas(e.clientX, e.clientY);
      addShapeToCanvas(item, pt.x - item.w / 2, pt.y - item.h / 2);
    } catch (error) {
      showToast("Bentuk yang ditarik tidak valid.", "alert-circle");
    }
  };

  function handlePointerDown(clientX, clientY, button, shiftKey, targetEl) {
    closeAllPopovers();
    commitInlineEditor();

    const pg = curPage();
    const pt = clientToCanvas(clientX, clientY);

    if (button === 1 || state.spaceHeld || state.activeTool === "pan") {
      interact.mode = "pan";
      interact.startX = clientX;
      interact.startY = clientY;
      interact.panX0 = pg.panX;
      interact.panY0 = pg.panY;
      svgEl.classList.add("cursor-grabbing");
      return;
    }

    if (button !== 0) return;

    if (state.activeTool === "text") {
      const textNode = addShapeToCanvas(
        {
          type: "text",
          label: "Teks Bebas",
          w: 140,
          h: 40,
          fill: "transparent",
          stroke: "transparent",
          text: "",
        },
        pt.x - 70,
        pt.y - 20,
      );
      setActiveTool("select");
      if (textNode) openInlineEditor(textNode, "node");
      return;
    }

    const portEl = targetEl.closest ? targetEl.closest(".conn-port") : null;
    if (portEl) {
      interact.mode = "connect";
      interact.connSrcId = portEl.dataset.nodeId;
      interact.connSrcPort = portEl.dataset.port;
      return;
    }

    const handleEl = targetEl.closest
      ? targetEl.closest(".resize-handle")
      : null;
    if (handleEl) {
      interact.mode = "resize";
      interact.resizeId = handleEl.dataset.nodeId;
      interact.resizeDir = handleEl.dataset.handle;
      interact.startX = clientX;
      interact.startY = clientY;
      const n = pg.nodes.find((item) => item.id === interact.resizeId);
      interact.snapshots = { [n.id]: { ...n } };
      return;
    }

    const nodeEl = targetEl.closest ? targetEl.closest(".node-group") : null;
    if (nodeEl) {
      const nid = nodeEl.dataset.nodeId;
      if (state.activeTool === "connect") {
        interact.mode = "connect";
        interact.connSrcId = nid;
        const sourceNode = pg.nodes.find((item) => item.id === nid);
        interact.connSrcPort = sourceNode
          ? getNearestPort(sourceNode, pt)
          : "e";
        return;
      }

      const previousSelection = state.selectedNodeIds.join("\u0000");
      const hadSelectedEdge = state.selectedEdgeId !== null;
      state.selectedEdgeId = null;
      if (shiftKey) {
        if (state.selectedNodeIds.includes(nid)) {
          state.selectedNodeIds = state.selectedNodeIds.filter(
            (id) => id !== nid,
          );
        } else {
          state.selectedNodeIds.push(nid);
        }
      } else if (!state.selectedNodeIds.includes(nid)) {
        state.selectedNodeIds = [nid];
      }
      const selectionChanged =
        hadSelectedEdge || previousSelection !== state.selectedNodeIds.join("\u0000");

      interact.mode = "move";
      interact.startX = clientX;
      interact.startY = clientY;
      interact.snapshots = {};
      state.selectedNodeIds.forEach((id) => {
        const n = pg.nodes.find((item) => item.id === id);
        if (n) interact.snapshots[id] = { x: n.x, y: n.y, w: n.w, h: n.h };
      });

      // Do not replace the active SVG target on an unchanged second click;
      // otherwise the browser's subsequent dblclick event targets a detached node.
      if (selectionChanged) {
        renderCanvas();
        renderInspector();
      }
      return;
    }

    const edgeEl = targetEl.closest ? targetEl.closest(".edge-group") : null;
    if (edgeEl) {
      state.selectedNodeIds = [];
      state.selectedEdgeId = edgeEl.dataset.edgeId;
      renderCanvas();
      renderInspector();
      return;
    }

    // Kosong -> Marquee multi-select
    state.selectedNodeIds = [];
    state.selectedEdgeId = null;
    interact.mode = "marquee";
    interact.marqueeOrigin = pt;
    renderCanvas();
    renderInspector();
  }

  function handlePointerMove(clientX, clientY, targetEl) {
    const pg = curPage();
    if (!pg) return;
    const pt = clientToCanvas(clientX, clientY);
    document.getElementById("status-coords").textContent =
      `X: ${Math.round(pt.x)}, Y: ${Math.round(pt.y)}`;

    if (!interact.mode) {
      const nEl =
        targetEl && targetEl.closest ? targetEl.closest(".node-group") : null;
      const pEl =
        targetEl && targetEl.closest ? targetEl.closest(".conn-port") : null;
      const hov = pEl ? pEl.dataset.nodeId : nEl ? nEl.dataset.nodeId : null;
      if (hov !== hoveredNodeId) {
        hoveredNodeId = hov;
        renderCanvas();
      }
      return;
    }

    if (interact.mode === "pan") {
      pg.panX = interact.panX0 + (clientX - interact.startX);
      pg.panY = interact.panY0 + (clientY - interact.startY);
      renderCanvas();
      return;
    }

    if (interact.mode === "move") {
      const dx = (clientX - interact.startX) / pg.zoom;
      const dy = (clientY - interact.startY) / pg.zoom;
      let guides = "";

      state.selectedNodeIds.forEach((id) => {
        const snap = interact.snapshots[id];
        const n = pg.nodes.find((item) => item.id === id);
        if (!snap || !n) return;

        let nx = snap.x + dx;
        let ny = snap.y + dy;
        if (state.snapToGrid) {
          nx = Math.round(nx / state.gridSize) * state.gridSize;
          ny = Math.round(ny / state.gridSize) * state.gridSize;
        }

        if (state.smartGuides && state.selectedNodeIds.length === 1) {
          const cx = nx + n.w / 2;
          const cy = ny + n.h / 2;
          pg.nodes.forEach((other) => {
            if (other.id === n.id) return;
            const ocx = other.x + other.w / 2;
            const ocy = other.y + other.h / 2;
            if (Math.abs(cx - ocx) < 6) {
              nx = ocx - n.w / 2;
              guides += `<line x1="${ocx}" y1="${Math.min(ny, other.y) - 24}" x2="${ocx}" y2="${Math.max(ny + n.h, other.y + other.h) + 24}" stroke="#ec4899" stroke-width="1.3" stroke-dasharray="4,3" />`;
            }
            if (Math.abs(cy - ocy) < 6) {
              ny = ocy - n.h / 2;
              guides += `<line x1="${Math.min(nx, other.x) - 24}" y1="${ocy}" x2="${Math.max(nx + n.w, other.x + other.w) + 24}" y2="${ocy}" stroke="#ec4899" stroke-width="1.3" stroke-dasharray="4,3" />`;
            }
          });
        }

        n.x = nx;
        n.y = ny;
      });

      guidesLayer.innerHTML = guides;
      renderCanvas();
      return;
    }

    if (interact.mode === "resize") {
      const dx = (clientX - interact.startX) / pg.zoom;
      const dy = (clientY - interact.startY) / pg.zoom;
      const snap = interact.snapshots[interact.resizeId];
      const n = pg.nodes.find((item) => item.id === interact.resizeId);
      if (!snap || !n) return;

      let { x, y, w, h } = snap;
      const dir = interact.resizeDir;
      const minNodeHeight = n.type === "erd_table"
        ? 34 + Math.max(1, (n.columns || []).length) * 24 + 8
        : 28;
      if (dir.includes("e")) w = Math.max(40, snap.w + dx);
      if (dir.includes("s")) h = Math.max(minNodeHeight, snap.h + dy);
      if (dir.includes("w")) {
        const nw = Math.max(40, snap.w - dx);
        x = snap.x + (snap.w - nw);
        w = nw;
      }
      if (dir.includes("n")) {
        const nh = Math.max(minNodeHeight, snap.h - dy);
        y = snap.y + (snap.h - nh);
        h = nh;
      }

      if (state.snapToGrid) {
        x = Math.round(x / state.gridSize) * state.gridSize;
        y = Math.round(y / state.gridSize) * state.gridSize;
        w = Math.max(40, Math.round(w / state.gridSize) * state.gridSize);
        h = Math.max(minNodeHeight, Math.round(h / state.gridSize) * state.gridSize);
      }

      n.x = x;
      n.y = y;
      n.w = w;
      n.h = h;
      renderCanvas();
      return;
    }

    if (interact.mode === "connect") {
      const src = pg.nodes.find((item) => item.id === interact.connSrcId);
      if (!src) return;
      const p1 = getPortPoint(src, interact.connSrcPort);
      guidesLayer.innerHTML = `
        <line x1="${p1.x}" y1="${p1.y}" x2="${pt.x}" y2="${pt.y}" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5,4" />
        <circle cx="${pt.x}" cy="${pt.y}" r="4.5" fill="#2563eb" />
      `;
      return;
    }

    if (interact.mode === "marquee") {
      const sx = Math.min(interact.marqueeOrigin.x, pt.x);
      const sy = Math.min(interact.marqueeOrigin.y, pt.y);
      const sw = Math.abs(pt.x - interact.marqueeOrigin.x);
      const sh = Math.abs(pt.y - interact.marqueeOrigin.y);

      guidesLayer.innerHTML = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="rgba(37, 99, 235, 0.12)" stroke="#2563eb" stroke-width="1.2" stroke-dasharray="4,2" />`;
      state.selectedNodeIds = pg.nodes
        .filter(
          (n) =>
            n.x < sx + sw && n.x + n.w > sx && n.y < sy + sh && n.y + n.h > sy,
        )
        .map((n) => n.id);
      renderCanvas();
    }
  }

  function handlePointerUp(clientX, clientY) {
    if (!interact.mode) return;
    const pg = curPage();

    if (interact.mode === "pan") {
      svgEl.classList.remove("cursor-grabbing");
      persistState();
    } else if (interact.mode === "move" || interact.mode === "resize") {
      pushHistory();
      renderInspector();
    } else if (interact.mode === "connect") {
      const pt = clientToCanvas(clientX, clientY);
      const tgt = [...pg.nodes]
        .reverse()
        .find(
          (n) =>
            n.id !== interact.connSrcId &&
            pt.x >= n.x - 16 &&
            pt.x <= n.x + n.w + 16 &&
            pt.y >= n.y - 16 &&
            pt.y <= n.y + n.h + 16,
        );
      if (tgt) {
        if (pg.edges.length >= LIMITS.edgesPerPage) {
          showToast(`Maksimal ${LIMITS.edgesPerPage} konektor per halaman.`, "alert-circle");
          guidesLayer.innerHTML = "";
          interact.mode = null;
          return;
        }
        let bestPort = "n";
        let minD = Infinity;
        ["n", "s", "e", "w"].forEach((pk) => {
          const pc = getPortPoint(tgt, pk);
          const dist = Math.hypot(pc.x - pt.x, pc.y - pt.y);
          if (dist < minD) {
            minD = dist;
            bestPort = pk;
          }
        });

        const duplicate = pg.edges.find(
          (edge) =>
            edge.source === interact.connSrcId &&
            edge.sourcePort === interact.connSrcPort &&
            edge.target === tgt.id &&
            edge.targetPort === bestPort,
        );
        if (duplicate) {
          showToast(
            "Konektor dengan titik awal dan akhir yang sama sudah tersedia.",
            "info",
          );
        } else {
          const edge = createDefaultEdge({
            source: interact.connSrcId,
            sourcePort: interact.connSrcPort,
            target: tgt.id,
            targetPort: bestPort,
            // A manual edge has no known parent/child semantics; avoid a misleading 1:N marker.
            arrow: "arrow",
          });
          pg.edges.push(edge);
          state.selectedNodeIds = [];
          state.selectedEdgeId = edge.id;
          pushHistory();
        }
      }
      if (state.activeTool === "connect") setActiveTool("select");
    } else if (interact.mode === "marquee") {
      renderInspector();
    }

    guidesLayer.innerHTML = "";
    interact.mode = null;
    renderCanvas();
  }

  // Mouse Events
  svgEl.addEventListener("mousedown", (e) => {
    // Prevent the SVG canvas from reclaiming focus immediately after the text editor opens.
    if (state.activeTool === "text" && e.button === 0) e.preventDefault();
    handlePointerDown(e.clientX, e.clientY, e.button, e.shiftKey, e.target);
  });
  window.addEventListener("mousemove", (e) =>
    handlePointerMove(e.clientX, e.clientY, e.target),
  );
  window.addEventListener("mouseup", (e) =>
    handlePointerUp(e.clientX, e.clientY),
  );

  // Touch Events (Dukungan Mobile & Tablet)
  let lastTouchPt = { x: 0, y: 0 };
  svgEl.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 1) {
        const t = e.touches[0];
        lastTouchPt = { x: t.clientX, y: t.clientY };
        if (state.activeTool === "text") e.preventDefault();
        handlePointerDown(t.clientX, t.clientY, 0, false, e.target);
      }
    },
    { passive: false },
  );

  svgEl.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length === 1 && interact.mode) {
        e.preventDefault();
        const t = e.touches[0];
        lastTouchPt = { x: t.clientX, y: t.clientY };
        handlePointerMove(t.clientX, t.clientY, e.target);
      }
    },
    { passive: false },
  );

  svgEl.addEventListener("touchend", () => {
    if (interact.mode) handlePointerUp(lastTouchPt.x, lastTouchPt.y);
  });

  let viewPersistTimer = null;
  window.addEventListener("beforeunload", persistState);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") persistState();
  });

  // Wheel Zoom
  svgEl.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const pg = curPage();
      const rect = svgEl.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      const nextZ = Math.max(0.25, Math.min(3.0, pg.zoom * factor));

      pg.panX = mx - ((mx - pg.panX) / pg.zoom) * nextZ;
      pg.panY = my - ((my - pg.panY) / pg.zoom) * nextZ;
      pg.zoom = nextZ;
      renderCanvas();
      window.clearTimeout(viewPersistTimer);
      viewPersistTimer = window.setTimeout(persistState, 180);
    },
    { passive: false },
  );

  // Inline Text Editor (Double Click)
  const inlineEditor = document.getElementById("inline-text-editor");
  inlineEditor.maxLength = LIMITS.textLength;
  let inlineTarget = null;

  function openInlineEditor(target, kind = "node", pointerEvent = null) {
    if (!target || !inlineEditor) return;
    const pg = curPage();
    const stageRect = stageEl.getBoundingClientRect();
    inlineTarget = { kind, id: target.id };

    if (kind === "node") {
      const point = svgEl.createSVGPoint();
      point.x = target.x;
      point.y = target.y + (target.type === "erd_table" ? 0 : target.h * 0.18);
      const matrix = viewportG.getScreenCTM();
      const screenPoint = matrix ? point.matrixTransform(matrix) : null;
      inlineEditor.style.left = `${screenPoint ? screenPoint.x - stageRect.left : pg.panX + target.x * pg.zoom}px`;
      inlineEditor.style.top = `${screenPoint ? screenPoint.y - stageRect.top : pg.panY + target.y * pg.zoom}px`;
      inlineEditor.style.width = `${Math.max(115, target.w * pg.zoom)}px`;
      inlineEditor.style.height = `${target.type === "erd_table" ? Math.max(32, 34 * pg.zoom) : Math.max(42, target.h * 0.64 * pg.zoom)}px`;
      inlineEditor.value = target.type === "erd_table" ? target.tableName : target.text || "";
    } else {
      const rect = svgEl.getBoundingClientRect();
      inlineEditor.style.left = `${(pointerEvent?.clientX ?? rect.left + rect.width / 2) - stageRect.left - 70}px`;
      inlineEditor.style.top = `${(pointerEvent?.clientY ?? rect.top + rect.height / 2) - stageRect.top - 16}px`;
      inlineEditor.style.width = "140px";
      inlineEditor.style.height = "32px";
      inlineEditor.value = target.label || "";
    }

    inlineEditor.style.display = "block";
    inlineEditor.style.zIndex = "50";
    inlineEditor.focus();
    inlineEditor.select();
  }

  svgEl.addEventListener("dblclick", (e) => {
    const pg = curPage();
    const nEl = e.target.closest ? e.target.closest(".node-group") : null;
    if (nEl) {
      const node = pg.nodes.find((item) => item.id === nEl.dataset.nodeId);
      if (node) openInlineEditor(node, "node", e);
      return;
    }

    const edgeEl = e.target.closest ? e.target.closest(".edge-group") : null;
    if (edgeEl) {
      const edge = pg.edges.find((item) => item.id === edgeEl.dataset.edgeId);
      if (edge) openInlineEditor(edge, "edge", e);
    }
  });

  function commitInlineEditor() {
    if (!inlineTarget) return;
    const pg = curPage();
    if (inlineTarget.kind === "node") {
      const n = pg.nodes.find((item) => item.id === inlineTarget.id);
      if (n) {
        if (n.type === "erd_table") {
          if (!renameERDTable(pg, n, inlineEditor.value)) inlineEditor.value = n.tableName;
        } else {
          n.text = String(inlineEditor.value || "").slice(0, LIMITS.textLength);
        }
      }
    } else if (inlineTarget.kind === "edge") {
      const edge = pg.edges.find((item) => item.id === inlineTarget.id);
      if (edge) edge.label = String(inlineEditor.value || "").trim().slice(0, 500);
    }
    inlineTarget = null;
    inlineEditor.style.display = "none";
    pushHistory();
    renderAll();
  }

  inlineEditor.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      commitInlineEditor();
    } else if (e.key === "Escape") {
      inlineTarget = null;
      inlineEditor.style.display = "none";
      renderCanvas();
    }
  });
  inlineEditor.addEventListener("blur", commitInlineEditor);
  inlineEditor.addEventListener("mousedown", (event) => event.stopPropagation());
  inlineEditor.addEventListener("touchstart", (event) => event.stopPropagation(), { passive: true });

  // Menu Konteks Klik Kanan
  const ctxMenu = document.getElementById("canvas-context-menu");
  svgEl.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const nEl = e.target.closest(".node-group");
    if (nEl && !state.selectedNodeIds.includes(nEl.dataset.nodeId)) {
      state.selectedNodeIds = [nEl.dataset.nodeId];
      state.selectedEdgeId = null;
      renderAll();
    }
    ctxMenu.style.left = `${Math.min(window.innerWidth - 215, e.clientX)}px`;
    ctxMenu.style.top = `${Math.min(window.innerHeight - 250, e.clientY)}px`;
    ctxMenu.classList.add("open");
  });

  // --- 11. PANEL KANAN INSPECTOR & EDITOR KOLOM ERD ---
  function syncERDRelationships(page) {
    if (!page) return;
    const existingManaged = new Map(
      page.edges
        .filter((edge) => edge.erdRelationKey)
        .map((edge) => [edge.erdRelationKey, edge]),
    );
    const legacyEdges = page.edges.filter((edge) => !edge.erdRelationKey);
    const managedEdges = [];
    let relationLimitReached = false;

    page.nodes
      .filter((node) => node.type === "erd_table")
      .forEach((child) => {
        (child.columns || [])
          .filter((column) => column.fk && column.refTable)
          .forEach((column) => {
            const parent = page.nodes.find(
              (node) =>
                node.type === "erd_table" &&
                node.id !== child.id &&
                node.tableName.toLowerCase() === String(column.refTable).toLowerCase() &&
                String(node.schemaName || "").toLowerCase() === String(column.refSchema || child.schemaName || "").toLowerCase(),
            );
            if (!parent) return;
            const key = `${parent.id}:${child.id}:${column.name.toLowerCase()}`;
            const relationColumnIdentity = (candidate) => {
              if (candidate.erdColumnName) return String(candidate.erdColumnName).toLowerCase();
              if (candidate.erdRelationKey) {
                const parts = String(candidate.erdRelationKey).split(":");
                return String(parts.slice(2).join(":" )).toLowerCase();
              }
              return String(candidate.label || "").toLowerCase();
            };
            let edge = existingManaged.get(key) || [...existingManaged.values()].find(
              (candidate) => candidate.source === parent.id && candidate.target === child.id &&
                relationColumnIdentity(candidate) === column.name.toLowerCase(),
            );
            if (!edge) {
              edge = legacyEdges.find(
                (candidate) =>
                  candidate.source === parent.id &&
                  candidate.target === child.id &&
                  relationColumnIdentity(candidate) === column.name.toLowerCase(),
              );
              if (edge) {
                legacyEdges.splice(legacyEdges.indexOf(edge), 1);
              }
            }
            if (edge) {
              const previousColumnName = relationColumnIdentity(edge);
              if (!edge.label || edge.label.toLowerCase() === previousColumnName)
                edge.label = column.name;
              edge.erdRelationKey = key;
              edge.erdColumnName = column.name;
              edge.source = parent.id;
              edge.target = child.id;
              // Keep user-configured label, routing, color, width, arrow, and ports.
              managedEdges.push(edge);
              for (const [managedKey, managedEdge] of existingManaged.entries()) {
                if (managedEdge === edge) existingManaged.delete(managedKey);
              }
              return;
            }

            if (legacyEdges.length + managedEdges.length >= LIMITS.edgesPerPage) {
              relationLimitReached = true;
              return;
            }
            const dx = child.x + child.w / 2 - (parent.x + parent.w / 2);
            const dy = child.y + child.h / 2 - (parent.y + parent.h / 2);
            const sourcePort = Math.abs(dx) >= Math.abs(dy)
              ? (dx >= 0 ? "e" : "w")
              : (dy >= 0 ? "s" : "n");
            const targetPort = sourcePort === "e" ? "w" : sourcePort === "w" ? "e" : sourcePort === "s" ? "n" : "s";
            managedEdges.push(
              createDefaultEdge({
                source: parent.id,
                sourcePort,
                target: child.id,
                targetPort,
                label: column.name,
                routing: "orthogonal",
                arrow: "erd-1n",
                erdRelationKey: key,
                erdColumnName: column.name,
              }),
            );
          });
      });
    page.edges = [...legacyEdges, ...managedEdges];
    if (relationLimitReached) {
      showToast(
        `Jumlah konektor dibatasi ${LIMITS.edgesPerPage}. Sebagian relasi FK tetap tersimpan pada metadata tabel tetapi tidak ditampilkan sebagai konektor.`,
        "alert-circle",
      );
    }
  }

  function syncERDConstraintGroups(tableNode) {
    const columns = tableNode.columns || [];
    const columnMap = new Map(
      columns.map((column) => [column.name.toLowerCase(), column]),
    );
    tableNode.uniqueGroups = (tableNode.uniqueGroups || [])
      .map((group) =>
        group.filter((name) => columnMap.has(String(name).toLowerCase())),
      )
      .filter((group) => group.length > 1);
    tableNode.foreignKeyGroups = (tableNode.foreignKeyGroups || []).filter(
      (group) => {
        const members = (group.columns || []).map((name) =>
          columnMap.get(String(name).toLowerCase()),
        );
        return (
          members.length > 1 &&
          members.every(
            (column) =>
              column &&
              column.fk &&
              column.refTable &&
              column.refTable.toLowerCase() ===
                String(group.refTable).toLowerCase() &&
              String(column.refSchema || "").toLowerCase() ===
                String(group.refSchema || "").toLowerCase(),
          )
        );
      },
    );
  }

  function renameERDTable(page, tableNode, nextName) {
    const previousName = tableNode.tableName;
    const normalizedName = String(nextName || "").trim().slice(0, 128);
    if (!normalizedName) {
      showToast("Nama tabel tidak boleh kosong.", "alert-circle");
      return false;
    }
    const nameConflict = page.nodes.some(
      (node) =>
        node !== tableNode &&
        node.type === "erd_table" &&
        String(node.schemaName || "").toLowerCase() === String(tableNode.schemaName || "").toLowerCase() &&
        node.tableName.toLowerCase() === normalizedName.toLowerCase(),
    );
    if (nameConflict) {
      showToast("Nama tabel sudah digunakan oleh tabel lain dalam schema yang sama.", "alert-circle");
      return false;
    }
    if (previousName === normalizedName) return true;

    tableNode.tableName = normalizedName;
    tableNode.text = normalizedName;
    page.nodes
      .filter((node) => node.type === "erd_table")
      .forEach((node) => {
        (node.columns || []).forEach((column) => {
          const sameSchema = String(column.refSchema || node.schemaName || "").toLowerCase() === String(tableNode.schemaName || "").toLowerCase();
          if (
            column.refTable && sameSchema &&
            column.refTable.toLowerCase() === previousName.toLowerCase()
          ) column.refTable = normalizedName;
        });
        (node.foreignKeyGroups || []).forEach((group) => {
          const sameSchema = String(group.refSchema || node.schemaName || "").toLowerCase() === String(tableNode.schemaName || "").toLowerCase();
          if (
            group.refTable && sameSchema &&
            group.refTable.toLowerCase() === previousName.toLowerCase()
          ) group.refTable = normalizedName;
        });
      });
    syncERDRelationships(page);
    return true;
  }

  function renderInspector() {
    const body = document.getElementById("inspector-scroll");
    const tabsBar = document.getElementById("inspector-tabs-bar");
    const pg = curPage();
    const selNodes = pg.nodes.filter((n) =>
      state.selectedNodeIds.includes(n.id),
    );
    const selEdge = pg.edges.find((e) => e.id === state.selectedEdgeId);

    // 1) Konektor dipilih
    if (selEdge) {
      tabsBar.style.display = "none";
      body.innerHTML = `
        <div class="insp-section">
          <div class="insp-label-hdr">Rute Konektor</div>
          <div class="btn-group-seg">
            <button class="seg-btn ${selEdge.routing === "orthogonal" ? "active" : ""}" data-r="orthogonal"><i data-lucide="corner-down-right" class="icon-xs"></i> Ortogonal</button>
            <button class="seg-btn ${selEdge.routing === "straight" ? "active" : ""}" data-r="straight"><i data-lucide="minus" class="icon-xs"></i> Lurus</button>
            <button class="seg-btn ${selEdge.routing === "curved" ? "active" : ""}" data-r="curved"><i data-lucide="spline" class="icon-xs"></i> Lengkung</button>
          </div>
        </div>

        <div class="insp-section">
          <div class="insp-label-hdr">Ujung &amp; Kardinalitas ERD</div>
          <div class="btn-group-seg" style="flex-wrap:wrap;">
            <button class="seg-btn ${selEdge.arrow === "arrow" ? "active" : ""}" data-a="arrow">Panah</button>
            <button class="seg-btn ${selEdge.arrow === "both" ? "active" : ""}" data-a="both">Dua Arah</button>
            <button class="seg-btn ${selEdge.arrow === "none" ? "active" : ""}" data-a="none">Tanpa</button>
          </div>
          <div class="btn-group-seg">
            <button class="seg-btn ${selEdge.arrow === "erd-1n" ? "active" : ""}" data-a="erd-1n">Relasi 1 : N</button>
            <button class="seg-btn ${selEdge.arrow === "erd-11" ? "active" : ""}" data-a="erd-11">Relasi 1 : 1</button>
          </div>
        </div>

        <div class="insp-section">
          <div class="insp-label-hdr">Gaya Garis &amp; Label</div>
          <div class="insp-row">
            <span>Teks Label</span>
            <input type="text" class="form-ctrl" id="ed-lbl" style="width:140px;" value="${escXML(selEdge.label)}" />
          </div>
          <div class="insp-row">
            <span>Warna Garis</span>
            <input type="color" class="form-ctrl" id="ed-col" value="${selEdge.stroke}" />
          </div>
          <div class="insp-row">
            <span>Ketebalan</span>
            <input type="number" class="form-ctrl" id="ed-sw" min="1" max="8" step="0.5" value="${selEdge.strokeWidth}" />
          </div>
          <div class="insp-row">
            <span>Pola Garis</span>
            <select class="form-select" id="ed-style">
              <option value="solid" ${selEdge.strokeStyle === "solid" ? "selected" : ""}>Solid</option>
              <option value="dashed" ${selEdge.strokeStyle === "dashed" ? "selected" : ""}>Putus-putus</option>
              <option value="dotted" ${selEdge.strokeStyle === "dotted" ? "selected" : ""}>Titik-titik</option>
            </select>
          </div>
        </div>

        <button class="seg-btn" id="btn-del-edge" style="background:var(--danger); color:#fff; border:none;">
          <i data-lucide="trash-2" class="icon-xs"></i> Hapus Konektor
        </button>
      `;

      body.querySelectorAll("[data-r]").forEach((b) => {
        b.onclick = () => {
          selEdge.routing = b.dataset.r;
          pushHistory();
          renderAll();
        };
      });
      body.querySelectorAll("[data-a]").forEach((b) => {
        b.onclick = () => {
          selEdge.arrow = b.dataset.a;
          pushHistory();
          renderAll();
        };
      });
      body.querySelector("#ed-lbl").maxLength = 500;
      body.querySelector("#ed-lbl").oninput = (e) => {
        selEdge.label = e.target.value.slice(0, 500);
        renderCanvas();
      };
      body.querySelector("#ed-lbl").onchange = () => pushHistory();
      body.querySelector("#ed-col").oninput = (e) => {
        selEdge.stroke = e.target.value;
        renderCanvas();
      };
      body.querySelector("#ed-col").onchange = () => pushHistory();
      body.querySelector("#ed-sw").onchange = (e) => {
        selEdge.strokeWidth = Number(e.target.value);
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#ed-style").onchange = (e) => {
        selEdge.strokeStyle = e.target.value;
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#btn-del-edge").onclick = deleteSelection;
      refreshIcons();
      return;
    }

    // 2) Tidak ada objek terpilih -> Pengaturan Kanvas & Statistik
    if (selNodes.length === 0) {
      tabsBar.style.display = "none";
      const erdCount = pg.nodes.filter((n) => n.type === "erd_table").length;
      body.innerHTML = `
        <div class="insp-section">
          <div class="insp-label-hdr">Pengaturan Kanvas</div>
          <label class="insp-row" style="cursor:pointer;">
            <span>Tampilkan Dot Grid</span>
            <input type="checkbox" id="c-grid" ${state.showGrid ? "checked" : ""} />
          </label>
          <label class="insp-row" style="cursor:pointer;">
            <span>Tempel ke Grid (Snap)</span>
            <input type="checkbox" id="c-snap" ${state.snapToGrid ? "checked" : ""} />
          </label>
          <label class="insp-row" style="cursor:pointer;">
            <span>Smart Alignment Guides</span>
            <input type="checkbox" id="c-guides" ${state.smartGuides ? "checked" : ""} />
          </label>
          <label class="insp-row" style="cursor:pointer;">
            <span>Gaya Sketsa Tangan Global</span>
            <input type="checkbox" id="c-sketch" ${state.sketchMode ? "checked" : ""} />
          </label>
        </div>

        <div class="insp-section">
          <div class="insp-label-hdr">Ringkasan Halaman Aktif</div>
          <div class="insp-row"><span>Total Bentuk &amp; Tabel</span><strong>${pg.nodes.length}</strong></div>
          <div class="insp-row"><span>Entitas Tabel ERD</span><strong>${erdCount}</strong></div>
          <div class="insp-row"><span>Total Konektor / Relasi</span><strong>${pg.edges.length}</strong></div>
          <div class="insp-row"><span>Tingkat Zoom</span><strong>${Math.round(pg.zoom * 100)}%</strong></div>
        </div>
      `;

      body.querySelector("#c-grid").onchange = (e) => {
        state.showGrid = e.target.checked;
        persistState();
        renderCanvas();
      };
      body.querySelector("#c-snap").onchange = (e) => {
        state.snapToGrid = e.target.checked;
        persistState();
      };
      body.querySelector("#c-guides").onchange = (e) => {
        state.smartGuides = e.target.checked;
        persistState();
      };
      body.querySelector("#c-sketch").onchange = (e) => {
        state.sketchMode = e.target.checked;
        persistState();
        document
          .getElementById("tb-sketch")
          .classList.toggle("active", state.sketchMode);
        renderCanvas();
      };
      refreshIcons();
      return;
    }

    const primary = selNodes[0];

    // 3) TABEL ERD TERPILIH -> Editor Kolom Interaktif + Tab Susun
    if (primary.type === "erd_table" && selNodes.length === 1) {
      tabsBar.style.display = "none";
      const availableERDTables = pg.nodes.filter(
        (node) => node.type === "erd_table",
      );
      const colsMarkup = (primary.columns || [])
        .map(
          (col, idx) => `
          <div class="erd-col-box">
            <div class="erd-col-line1">
              <input type="text" class="form-ctrl erd-cname" data-i="${idx}" value="${escXML(col.name)}" style="flex:1; min-width:0; font-weight:600;" placeholder="nama_kolom" />
              <select class="form-select erd-ctype" data-i="${idx}" style="width:104px; font-family:var(--font-mono); font-size:10.5px;">
                ${!SQL_DATA_TYPES.includes(col.type) ? `<option value="${escXML(col.type)}" selected>${escXML(col.type)}</option>` : ""}
                ${SQL_DATA_TYPES.map((dt) => `<option value="${dt}" ${col.type === dt ? "selected" : ""}>${dt}</option>`).join("")}
              </select>
            </div>
            <div class="erd-col-line2">
              <div style="display:flex; gap:4px; flex-wrap:wrap;">
                <label class="constraint-chip" style="color:#b45309;"><input type="checkbox" class="erd-cpk" data-i="${idx}" ${col.pk ? "checked" : ""} /> PK</label>
                <label class="constraint-chip" style="color:#1d4ed8;"><input type="checkbox" class="erd-cfk" data-i="${idx}" ${col.fk ? "checked" : ""} /> FK</label>
                <label class="constraint-chip"><input type="checkbox" class="erd-cnn" data-i="${idx}" ${col.nn ? "checked" : ""} /> NN</label>
                <label class="constraint-chip" style="color:#7e22ce;"><input type="checkbox" class="erd-cuq" data-i="${idx}" ${col.uq ? "checked" : ""} /> UQ</label>
              </div>
              <div style="display:flex; gap:2px;">
                <button class="seg-btn erd-cmove-up" data-i="${idx}" style="width:22px; height:22px; padding:0;" title="Naikkan Urutan" ${idx === 0 ? "disabled" : ""}>
                  <i data-lucide="chevron-up" class="icon-xs"></i>
                </button>
                <button class="seg-btn erd-cmove-dn" data-i="${idx}" style="width:22px; height:22px; padding:0;" title="Turunkan Urutan" ${idx === primary.columns.length - 1 ? "disabled" : ""}>
                  <i data-lucide="chevron-down" class="icon-xs"></i>
                </button>
                <button class="seg-btn erd-cdel" data-i="${idx}" style="width:22px; height:22px; padding:0; color:var(--danger);" title="Hapus Kolom">
                  <i data-lucide="trash-2" class="icon-xs"></i>
                </button>
              </div>
            </div>
            ${
              col.fk
                ? `
              <div class="erd-col-line1">
                <select class="form-select erd-fk-table" data-i="${idx}" style="flex:1; min-width:0;">
                  <option value="">Pilih tabel referensi</option>
                  ${availableERDTables.map((table) => `<option value="${escXML(table.id)}" ${col.refTable === table.tableName && String(col.refSchema || "").toLowerCase() === String(table.schemaName || "").toLowerCase() ? "selected" : ""}>${escXML(table.schemaName ? `${table.schemaName}.${table.tableName}` : table.tableName)}</option>`).join("")}
                </select>
                <select class="form-select erd-fk-column" data-i="${idx}" style="flex:1; min-width:0;">
                  ${(availableERDTables.find((table) => table.tableName === col.refTable && String(table.schemaName || "").toLowerCase() === String(col.refSchema || "").toLowerCase())?.columns || []).map((column) => `<option value="${escXML(column.name)}" ${col.refCol === column.name ? "selected" : ""}>${escXML(column.name)}</option>`).join("")}
                </select>
              </div>
            `
                : ""
            }
          </div>
        `,
        )
        .join("");

      body.innerHTML = `
        <div class="insp-section">
          <div class="insp-label-hdr">Entitas Tabel ERD</div>
          <div class="insp-row">
            <span>Nama Tabel</span>
            <input type="text" class="form-ctrl" id="erd-tname" style="width:155px; font-weight:700;" value="${escXML(primary.tableName)}" />
          </div>
          <div class="insp-row">
            <span>Warna Header</span>
            <input type="color" class="form-ctrl" id="erd-thdr" value="${primary.headerColor || "#2563eb"}" />
          </div>
        </div>

        <div class="insp-section">
          <div class="insp-label-hdr">
            <span>Struktur Kolom (${primary.columns.length})</span>
            <button class="seg-btn" id="btn-erd-addcol" style="flex:0 0 auto; height:24px; padding:0 8px; color:var(--accent); font-weight:700;">
              <i data-lucide="plus" class="icon-xs"></i> Kolom
            </button>
          </div>
          <div style="display:flex; flex-direction:column; gap:7px; margin-top:4px;">
            ${colsMarkup}
          </div>
        </div>

        <div class="insp-section">
          <div class="insp-label-hdr">Posisi &amp; Aksi</div>
          <div class="insp-row">
            <span>X / Y</span>
            <div style="display:flex; gap:5px;">
              <input type="number" class="form-ctrl" id="erd-x" value="${Math.round(primary.x)}" />
              <input type="number" class="form-ctrl" id="erd-y" value="${Math.round(primary.y)}" />
            </div>
          </div>
          <div class="btn-group-seg">
            <button class="seg-btn" id="erd-dup"><i data-lucide="copy-plus" class="icon-xs"></i> Duplikat</button>
            <button class="seg-btn" id="erd-del" style="color:var(--danger);"><i data-lucide="trash-2" class="icon-xs"></i> Hapus</button>
          </div>
        </div>
      `;

      const updateERDHeight = () => {
        primary.h = 34 + Math.max(1, primary.columns.length) * 24 + 8;
      };

      let previousTableName = primary.tableName;
      body.querySelector("#erd-tname").oninput = (e) => {
        const accepted = renameERDTable(pg, primary, e.target.value);
        if (!accepted) e.target.value = primary.tableName;
        previousTableName = primary.tableName;
        renderCanvas();
      };
      body.querySelector("#erd-tname").onchange = () => {
        primary.tableName = String(primary.tableName || previousTableName).trim();
        primary.text = primary.tableName;
        syncERDRelationships(pg);
        pushHistory();
        renderAll();
      };

      body.querySelector("#erd-thdr").oninput = (e) => {
        primary.headerColor = e.target.value;
        primary.stroke = e.target.value;
        renderCanvas();
      };
      body.querySelector("#erd-thdr").onchange = () => pushHistory();

      body.querySelector("#btn-erd-addcol").onclick = () => {
        if (primary.columns.length >= LIMITS.columnsPerTable) {
          showToast(`Maksimal ${LIMITS.columnsPerTable} kolom per tabel.`, "alert-circle");
          return;
        }
        primary.columns.push({
          name: "kolom_baru",
          type: "VARCHAR(100)",
          pk: false,
          fk: false,
          nn: false,
          uq: false,
        });
        updateERDHeight();
        pushHistory();
        renderAll();
      };

      body.querySelectorAll(".erd-cname").forEach((input) => {
        let previousColumnName = primary.columns[Number(input.dataset.i)].name;
        input.oninput = (event) => {
          const column = primary.columns[Number(input.dataset.i)];
          const nextName = event.target.value.trim().slice(0, 128);
          const nameConflict =
            !nextName ||
            primary.columns.some(
              (item) =>
                item !== column &&
                item.name.toLowerCase() === nextName.toLowerCase(),
            );
          if (nameConflict) {
            event.target.value = previousColumnName;
            return;
          }
          pg.nodes
            .filter((node) => node.type === "erd_table")
            .forEach((node) => {
              (node.columns || []).forEach((reference) => {
                if (
                  reference.refTable &&
                  reference.refTable.toLowerCase() ===
                    primary.tableName.toLowerCase() &&
                  reference.refCol === previousColumnName
                )
                  reference.refCol = nextName;
              });
              (node.foreignKeyGroups || []).forEach((group) => {
                if (
                  group.refTable &&
                  group.refTable.toLowerCase() ===
                    primary.tableName.toLowerCase()
                ) {
                  group.refColumns = (group.refColumns || []).map((name) =>
                    name === previousColumnName ? nextName : name,
                  );
                }
              });
            });
          column.name = nextName;
          (primary.uniqueGroups || []).forEach((group) => {
            const index = group.findIndex(
              (name) => name.toLowerCase() === previousColumnName.toLowerCase(),
            );
            if (index >= 0) group[index] = nextName;
          });
          (primary.foreignKeyGroups || []).forEach((group) => {
            const index = group.columns.findIndex(
              (name) => name.toLowerCase() === previousColumnName.toLowerCase(),
            );
            if (index >= 0) group.columns[index] = nextName;
          });
          previousColumnName = nextName;
          syncERDConstraintGroups(primary);
          syncERDRelationships(pg);
          renderCanvas();
        };
        input.onchange = () => {
          pushHistory();
          renderAll();
        };
      });
      body.querySelectorAll(".erd-ctype").forEach((sel) => {
        sel.onchange = (e) => {
          primary.columns[Number(sel.dataset.i)].type = e.target.value;
          pushHistory();
          renderCanvas();
        };
      });
      body.querySelectorAll(".erd-cpk").forEach((c) => {
        c.onchange = (e) => {
          primary.columns[Number(c.dataset.i)].pk = e.target.checked;
          pushHistory();
          renderCanvas();
        };
      });
      body.querySelectorAll(".erd-cfk").forEach((checkbox) => {
        checkbox.onchange = (event) => {
          const column = primary.columns[Number(checkbox.dataset.i)];
          column.fk = event.target.checked;
          if (column.fk && !column.refTable) {
            const target =
              availableERDTables.find((table) => table.id !== primary.id) ||
              primary;
            column.refTable = target.tableName;
            column.refSchema = target.schemaName || "";
            column.refCol =
              target.columns.find((item) => item.pk)?.name ||
              target.columns[0]?.name ||
              "id";
          }
          if (!column.fk) {
            column.refTable = null;
            column.refSchema = "";
            column.refCol = null;
          }
          syncERDConstraintGroups(primary);
          syncERDRelationships(pg);
          pushHistory();
          renderAll();
        };
      });
      body.querySelectorAll(".erd-fk-table").forEach((select) => {
        select.onchange = (event) => {
          const column = primary.columns[Number(select.dataset.i)];
          const target = availableERDTables.find(
            (table) => table.id === event.target.value,
          );
          column.refTable = target ? target.tableName : null;
          column.refSchema = target ? (target.schemaName || "") : "";
          column.refCol = target
            ? target.columns.find((item) => item.pk)?.name ||
              target.columns[0]?.name ||
              "id"
            : null;
          syncERDConstraintGroups(primary);
          syncERDRelationships(pg);
          pushHistory();
          renderAll();
        };
      });
      body.querySelectorAll(".erd-fk-column").forEach((select) => {
        select.onchange = (event) => {
          const column = primary.columns[Number(select.dataset.i)];
          column.refCol = event.target.value || "id";
          syncERDConstraintGroups(primary);
          syncERDRelationships(pg);
          pushHistory();
          renderAll();
        };
      });
      body.querySelectorAll(".erd-cnn").forEach((c) => {
        c.onchange = (e) => {
          primary.columns[Number(c.dataset.i)].nn = e.target.checked;
          pushHistory();
          renderCanvas();
        };
      });
      body.querySelectorAll(".erd-cuq").forEach((c) => {
        c.onchange = (e) => {
          primary.columns[Number(c.dataset.i)].uq = e.target.checked;
          pushHistory();
          renderCanvas();
        };
      });

      body.querySelectorAll(".erd-cmove-up").forEach((b) => {
        b.onclick = () => {
          const i = Number(b.dataset.i);
          if (i > 0) {
            [primary.columns[i - 1], primary.columns[i]] = [
              primary.columns[i],
              primary.columns[i - 1],
            ];
            pushHistory();
            renderAll();
          }
        };
      });
      body.querySelectorAll(".erd-cmove-dn").forEach((b) => {
        b.onclick = () => {
          const i = Number(b.dataset.i);
          if (i < primary.columns.length - 1) {
            [primary.columns[i + 1], primary.columns[i]] = [
              primary.columns[i],
              primary.columns[i + 1],
            ];
            pushHistory();
            renderAll();
          }
        };
      });
      body.querySelectorAll(".erd-cdel").forEach((button) => {
        button.onclick = () => {
          const removed = primary.columns[Number(button.dataset.i)];
          pg.nodes
            .filter((node) => node.type === "erd_table")
            .forEach((node) => {
              (node.columns || []).forEach((reference) => {
                if (
                  reference.refTable &&
                  reference.refTable.toLowerCase() ===
                    primary.tableName.toLowerCase() &&
                  reference.refCol === removed.name
                )
                  reference.refCol = "id";
              });
              (node.foreignKeyGroups || []).forEach((group) => {
                if (
                  group.refTable &&
                  group.refTable.toLowerCase() ===
                    primary.tableName.toLowerCase()
                ) {
                  group.refColumns = (group.refColumns || []).map((name) =>
                    name === removed.name ? "id" : name,
                  );
                }
              });
            });
          const deletedName = removed.name.toLowerCase();
          (primary.uniqueGroups || []).forEach((group) => {
            group.splice(
              0,
              group.length,
              ...group.filter((name) => name.toLowerCase() !== deletedName),
            );
          });
          primary.uniqueGroups = (primary.uniqueGroups || []).filter(
            (group) => group.length > 1,
          );
          (primary.foreignKeyGroups || []).forEach((group) => {
            if (
              group.columns.some((name) => name.toLowerCase() === deletedName)
            ) {
              group.columns.forEach((name) => {
                const member = primary.columns.find(
                  (column) => column.name.toLowerCase() === name.toLowerCase(),
                );
                if (member) {
                  member.fk = false;
                  member.refTable = null;
                  member.refCol = null;
                }
              });
            }
          });
          primary.foreignKeyGroups = (primary.foreignKeyGroups || []).filter(
            (group) =>
              !group.columns.some((name) => name.toLowerCase() === deletedName),
          );
          primary.columns.splice(Number(button.dataset.i), 1);
          updateERDHeight();
          syncERDRelationships(pg);
          pushHistory();
          renderAll();
        };
      });

      body.querySelector("#erd-x").onchange = (e) => {
        primary.x = Number(e.target.value);
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#erd-y").onchange = (e) => {
        primary.y = Number(e.target.value);
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#erd-dup").onclick = duplicateSelection;
      body.querySelector("#erd-del").onclick = deleteSelection;

      refreshIcons();
      return;
    }

    // 4) BENTUK STANDAR TERPILIH -> Tab Gaya, Teks, Susun
    tabsBar.style.display = "flex";

    if (state.activeInspectorTab === "style") {
      body.innerHTML = `
        <div class="insp-section">
          <div class="insp-label-hdr">Palet Warna Cepat</div>
          <div class="swatch-grid">
            ${COLOR_SWATCHES.map((c) => `<button class="swatch-btn" data-sw="${c}" style="background:${c === "transparent" ? "repeating-conic-gradient(#cbd5e1 0% 25%, #fff 0% 50%) 50% / 8px 8px" : c};"></button>`).join("")}
          </div>
        </div>

        <div class="insp-section">
          <div class="insp-label-hdr">Isi &amp; Garis Tepi</div>
          <div class="insp-row">
            <span>Warna Isi</span>
            <input type="color" class="form-ctrl" id="st-fill" value="${primary.fill.startsWith("#") ? primary.fill : "#ffffff"}" />
          </div>
          <div class="insp-row">
            <span>Warna Garis</span>
            <input type="color" class="form-ctrl" id="st-stroke" value="${primary.stroke.startsWith("#") ? primary.stroke : "#2563eb"}" />
          </div>
          <div class="insp-row">
            <span>Ketebalan Garis</span>
            <input type="number" class="form-ctrl" id="st-sw" min="0" max="12" step="0.5" value="${primary.strokeWidth}" />
          </div>
          <div class="insp-row">
            <span>Pola Garis</span>
            <select class="form-select" id="st-sstyle">
              <option value="solid" ${primary.strokeStyle === "solid" ? "selected" : ""}>Solid</option>
              <option value="dashed" ${primary.strokeStyle === "dashed" ? "selected" : ""}>Putus-putus</option>
              <option value="dotted" ${primary.strokeStyle === "dotted" ? "selected" : ""}>Titik-titik</option>
            </select>
          </div>
          <div class="insp-row">
            <span>Radius Sudut</span>
            <input type="number" class="form-ctrl" id="st-rad" min="0" max="50" value="${primary.radius}" />
          </div>
          <div class="insp-row">
            <span>Opasitas (${Math.round(primary.opacity * 100)}%)</span>
            <input type="range" id="st-op" min="0.1" max="1" step="0.05" value="${primary.opacity}" style="width:110px;" />
          </div>
          <label class="insp-row" style="cursor:pointer;">
            <span>Bayangan Kartu</span>
            <input type="checkbox" id="st-shadow" ${primary.shadow ? "checked" : ""} />
          </label>
          <label class="insp-row" style="cursor:pointer;">
            <span>Gaya Sketsa Tangan</span>
            <input type="checkbox" id="st-sketch" ${primary.sketch ? "checked" : ""} />
          </label>
        </div>
      `;

      body.querySelectorAll("[data-sw]").forEach((b) => {
        b.onclick = () => {
          selNodes.forEach((n) => {
            n.fill = b.dataset.sw;
          });
          pushHistory();
          renderAll();
        };
      });
      body.querySelector("#st-fill").oninput = (e) => {
        selNodes.forEach((n) => {
          n.fill = e.target.value;
        });
        renderCanvas();
      };
      body.querySelector("#st-fill").onchange = () => pushHistory();
      body.querySelector("#st-stroke").oninput = (e) => {
        selNodes.forEach((n) => {
          n.stroke = e.target.value;
        });
        renderCanvas();
      };
      body.querySelector("#st-stroke").onchange = () => pushHistory();
      body.querySelector("#st-sw").onchange = (e) => {
        selNodes.forEach((n) => {
          n.strokeWidth = Number(e.target.value);
        });
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#st-sstyle").onchange = (e) => {
        selNodes.forEach((n) => {
          n.strokeStyle = e.target.value;
        });
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#st-rad").onchange = (e) => {
        selNodes.forEach((n) => {
          n.radius = Number(e.target.value);
        });
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#st-op").oninput = (e) => {
        selNodes.forEach((n) => {
          n.opacity = Number(e.target.value);
        });
        renderCanvas();
      };
      body.querySelector("#st-op").onchange = () => pushHistory();
      body.querySelector("#st-shadow").onchange = (e) => {
        selNodes.forEach((n) => {
          n.shadow = e.target.checked;
        });
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#st-sketch").onchange = (e) => {
        selNodes.forEach((n) => {
          n.sketch = e.target.checked;
        });
        pushHistory();
        renderCanvas();
      };
    } else if (state.activeInspectorTab === "text") {
      body.innerHTML = `
        <div class="insp-section">
          <div class="insp-label-hdr">Tipografi Teks</div>
          <div class="insp-row">
            <span>Jenis Font</span>
            <select class="form-select" id="tx-font" style="width:145px;">
              <option value="'Plus Jakarta Sans', sans-serif" ${primary.fontFamily.includes("Jakarta") ? "selected" : ""}>Plus Jakarta Sans</option>
              <option value="Georgia, serif" ${primary.fontFamily.includes("Georgia") ? "selected" : ""}>Serif Klasik</option>
              <option value="'JetBrains Mono', monospace" ${primary.fontFamily.includes("JetBrains") ? "selected" : ""}>JetBrains Mono</option>
              <option value="'Architects Daughter', cursive" ${primary.fontFamily.includes("Architects") ? "selected" : ""}>Gaya Sketsa</option>
            </select>
          </div>
          <div class="insp-row">
            <span>Ukuran (px)</span>
            <input type="number" class="form-ctrl" id="tx-size" min="9" max="48" value="${primary.fontSize}" />
          </div>
          <div class="insp-row">
            <span>Warna Teks</span>
            <input type="color" class="form-ctrl" id="tx-col" value="${primary.textColor}" />
          </div>
          <div class="btn-group-seg">
            <button class="seg-btn ${primary.bold ? "active" : ""}" id="tx-bold"><i data-lucide="bold" class="icon-xs"></i></button>
            <button class="seg-btn ${primary.italic ? "active" : ""}" id="tx-italic"><i data-lucide="italic" class="icon-xs"></i></button>
            <button class="seg-btn ${primary.underline ? "active" : ""}" id="tx-under"><i data-lucide="underline" class="icon-xs"></i></button>
          </div>
          <div class="btn-group-seg">
            <button class="seg-btn ${primary.textAlign === "left" ? "active" : ""}" data-al="left"><i data-lucide="align-left" class="icon-xs"></i></button>
            <button class="seg-btn ${primary.textAlign === "center" ? "active" : ""}" data-al="center"><i data-lucide="align-center" class="icon-xs"></i></button>
            <button class="seg-btn ${primary.textAlign === "right" ? "active" : ""}" data-al="right"><i data-lucide="align-right" class="icon-xs"></i></button>
          </div>
        </div>
      `;

      body.querySelector("#tx-font").onchange = (e) => {
        selNodes.forEach((n) => {
          n.fontFamily = e.target.value;
        });
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#tx-size").onchange = (e) => {
        selNodes.forEach((n) => {
          n.fontSize = Number(e.target.value);
        });
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#tx-col").oninput = (e) => {
        selNodes.forEach((n) => {
          n.textColor = e.target.value;
        });
        renderCanvas();
      };
      body.querySelector("#tx-col").onchange = () => pushHistory();
      body.querySelector("#tx-bold").onclick = () => {
        const v = !primary.bold;
        selNodes.forEach((n) => {
          n.bold = v;
        });
        pushHistory();
        renderAll();
      };
      body.querySelector("#tx-italic").onclick = () => {
        const v = !primary.italic;
        selNodes.forEach((n) => {
          n.italic = v;
        });
        pushHistory();
        renderAll();
      };
      body.querySelector("#tx-under").onclick = () => {
        const v = !primary.underline;
        selNodes.forEach((n) => {
          n.underline = v;
        });
        pushHistory();
        renderAll();
      };
      body.querySelectorAll("[data-al]").forEach((b) => {
        b.onclick = () => {
          selNodes.forEach((n) => {
            n.textAlign = b.dataset.al;
          });
          pushHistory();
          renderAll();
        };
      });
    } else {
      body.innerHTML = `
        <div class="insp-section">
          <div class="insp-label-hdr">Dimensi &amp; Koordinat</div>
          <div class="insp-row"><span>Posisi X</span><input type="number" class="form-ctrl" id="ar-x" value="${Math.round(primary.x)}" /></div>
          <div class="insp-row"><span>Posisi Y</span><input type="number" class="form-ctrl" id="ar-y" value="${Math.round(primary.y)}" /></div>
          <div class="insp-row"><span>Lebar (W)</span><input type="number" class="form-ctrl" id="ar-w" min="24" value="${Math.round(primary.w)}" /></div>
          <div class="insp-row"><span>Tinggi (H)</span><input type="number" class="form-ctrl" id="ar-h" min="24" value="${Math.round(primary.h)}" /></div>
        </div>
        <div class="insp-section">
          <div class="insp-label-hdr">Urutan Lapisan (Z-Index)</div>
          <div class="btn-group-seg">
            <button class="seg-btn" id="ar-front"><i data-lucide="bring-to-front" class="icon-xs"></i> Depan</button>
            <button class="seg-btn" id="ar-back"><i data-lucide="send-to-back" class="icon-xs"></i> Belakang</button>
          </div>
          <div class="btn-group-seg">
            <button class="seg-btn" id="ar-dup"><i data-lucide="copy-plus" class="icon-xs"></i> Duplikat</button>
            <button class="seg-btn" id="ar-del" style="color:var(--danger);"><i data-lucide="trash-2" class="icon-xs"></i> Hapus</button>
          </div>
        </div>
      `;

      body.querySelector("#ar-x").onchange = (e) => {
        primary.x = Number(e.target.value);
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#ar-y").onchange = (e) => {
        primary.y = Number(e.target.value);
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#ar-w").onchange = (e) => {
        primary.w = Math.max(24, Number(e.target.value));
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#ar-h").onchange = (e) => {
        primary.h = Math.max(24, Number(e.target.value));
        pushHistory();
        renderCanvas();
      };
      body.querySelector("#ar-front").onclick = bringToFront;
      body.querySelector("#ar-back").onclick = sendToBack;
      body.querySelector("#ar-dup").onclick = duplicateSelection;
      body.querySelector("#ar-del").onclick = deleteSelection;
    }

    refreshIcons();
  }

  // --- 12. MULTI-HALAMAN BAWAH ---
  function renderPagesBar() {
    const list = document.getElementById("pages-list");
    list.innerHTML = "";
    state.pages.forEach((pg, idx) => {
      const tab = document.createElement("div");
      tab.className = `page-tab-item ${idx === state.activePageIdx ? "active" : ""}`;
      tab.title = "Klik untuk pindah halaman, klik ganda untuk ganti nama";
      tab.innerHTML = `
        <i data-lucide="file-spreadsheet" class="icon-xs"></i>
        <span>${escXML(pg.name)}</span>
        ${state.pages.length > 1 ? '<button type="button" class="pg-close" aria-label="Hapus halaman" title="Hapus halaman"><i data-lucide="x" class="icon-xs"></i></button>' : ""}
      `;
      tab.onclick = (event) => {
        if (event.target.closest(".pg-close")) {
          event.stopPropagation();
          if (state.pages.length <= 1) return;
          const removedIndex = idx;
          state.pages.splice(removedIndex, 1);
          if (removedIndex < state.activePageIdx) state.activePageIdx -= 1;
          else if (removedIndex === state.activePageIdx)
            state.activePageIdx = Math.min(
              removedIndex,
              state.pages.length - 1,
            );
          state.selectedNodeIds = [];
          state.selectedEdgeId = null;
          pushHistory();
          renderAll();
          return;
        }
        if (idx === state.activePageIdx) return;
        state.activePageIdx = idx;
        state.selectedNodeIds = [];
        state.selectedEdgeId = null;
        list
          .querySelectorAll(".page-tab-item")
          .forEach((item, itemIndex) =>
            item.classList.toggle("active", itemIndex === idx),
          );
        persistState();
        renderCanvas();
        renderInspector();
      };
      tab.ondblclick = (event) => {
        if (event.target.closest(".pg-close")) return;
        const span = tab.querySelector("span");
        if (!span) return;
        const input = document.createElement("input");
        input.type = "text";
        input.value = pg.name;
        input.maxLength = 120;
        input.style.width = "110px";
        input.style.fontSize = "11.5px";
        input.style.border = "1px solid var(--accent)";
        input.style.borderRadius = "3px";
        input.style.padding = "1px 4px";
        span.replaceWith(input);
        input.focus();
        input.select();
        let finished = false;
        const finishRename = (commit) => {
          if (finished) return;
          finished = true;
          if (commit) {
            pg.name = input.value.trim().slice(0, 120) || `Halaman ${idx + 1}`;
            pushHistory();
          }
          renderPagesBar();
        };
        input.onblur = () => finishRename(true);
        input.onkeydown = (keyEvent) => {
          if (keyEvent.key === "Enter") finishRename(true);
          if (keyEvent.key === "Escape") finishRename(false);
        };
        event.stopPropagation();
      };
      list.appendChild(tab);
    });
    const addPageBtn = document.createElement("button");
    addPageBtn.className = "mini-bar-btn";
    addPageBtn.title = "Tambah Halaman Baru";
    addPageBtn.setAttribute("aria-label", "Tambah halaman baru");
    addPageBtn.innerHTML = `<i data-lucide="plus" class="icon-xs"></i>`;
    addPageBtn.onclick = () => {
      if (state.pages.length >= LIMITS.pages) {
        showToast(`Maksimal ${LIMITS.pages} halaman dalam satu proyek.`, "alert-circle");
        return;
      }
      state.pages.push({
        id: "pg_" + Date.now(),
        name: `Halaman ${state.pages.length + 1}`,
        panX: 30,
        panY: 20,
        zoom: 1,
        nodes: [],
        edges: [],
      });
      state.activePageIdx = state.pages.length - 1;
      state.selectedNodeIds = [];
      state.selectedEdgeId = null;
      pushHistory();
      renderAll();
    };
    list.appendChild(addPageBtn);
    refreshIcons();
  }

  // --- 13. EKSPOR PNG, SVG, JSON, & SQL DDL ---
  function buildCleanSVGDocument() {
    const pg = curPage();
    if (!pg || pg.nodes.length === 0) return null;
    const bounds = [];
    const nodeById = new Map(pg.nodes.map((node) => [node.id, node]));
    pg.nodes.forEach((node) => {
      let maxY = node.y + node.h;
      if (node.type === "actor") {
        const maxChars = Math.max(
          4,
          Math.floor((node.w - 18) / (node.fontSize * 0.56)),
        );
        const lineCount = wrapSvgText(node.text || "", maxChars).length;
        maxY +=
          14 +
          node.fontSize * 0.85 +
          Math.max(0, lineCount - 1) * node.fontSize * 1.26;
      }
      bounds.push({ minX: node.x, minY: node.y, maxX: node.x + node.w, maxY });
    });
    pg.edges.forEach((edge) => {
      const source = nodeById.get(edge.source);
      const target = nodeById.get(edge.target);
      if (!source || !target) return;
      const p1 = getPortPoint(source, edge.sourcePort);
      const p2 = getPortPoint(target, edge.targetPort);
      const geometry = computeEdgePath(edge, p1, p2);
      const points = [p1, p2, { x: geometry.midX, y: geometry.midY }];
      if (edge.routing === "curved") {
        const dist = Math.max(48, Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.42);
        points.push(
          { x: p1.x + p1.dx * dist, y: p1.y + p1.dy * dist },
          { x: p2.x + p2.dx * dist, y: p2.y + p2.dy * dist },
        );
      } else if (edge.routing !== "straight") {
        const stub = 26;
        points.push(
          { x: p1.x + p1.dx * stub, y: p1.y + p1.dy * stub },
          { x: p2.x + p2.dx * stub, y: p2.y + p2.dy * stub },
        );
      }
      const arrowPad =
        edge.arrow === "erd-1n" || edge.arrow === "erd-11"
          ? 28
          : edge.arrow === "arrow" || edge.arrow === "both"
            ? 14
            : 2;
      bounds.push({
        minX: Math.min(...points.map((point) => point.x)) - arrowPad,
        minY: Math.min(...points.map((point) => point.y)) - arrowPad,
        maxX: Math.max(...points.map((point) => point.x)) + arrowPad,
        maxY: Math.max(...points.map((point) => point.y)) + arrowPad,
      });
      if (edge.label) {
        const labelHalfWidth = edge.label.length * 3.6 + 9;
        bounds.push({
          minX: geometry.midX - labelHalfWidth,
          minY: geometry.midY - 12,
          maxX: geometry.midX + labelHalfWidth,
          maxY: geometry.midY + 12,
        });
      }
    });
    const pad = 36;
    const minX = Math.min(...bounds.map((item) => item.minX)) - pad;
    const minY = Math.min(...bounds.map((item) => item.minY)) - pad;
    const maxX = Math.max(...bounds.map((item) => item.maxX)) + pad;
    const maxY = Math.max(...bounds.map((item) => item.maxY)) + pad;
    const width = Math.max(200, maxX - minX);
    const height = Math.max(150, maxY - minY);
    const surface = state.darkMode ? "#0f172a" : "#ffffff";
    const colors = new Map([
      ["var(--bg-surface)", surface],
      ["var(--text-primary)", state.darkMode ? "#f8fafc" : "#0f172a"],
      ["var(--bg-subtle)", state.darkMode ? "#1e293b" : "#f1f5f9"],
      ["var(--border)", state.darkMode ? "#1e293b" : "#e2e8f0"],
    ]);
    const resolveTheme = (markup) => {
      let result = markup;
      colors.forEach((value, key) => {
        result = result.split(key).join(value);
      });
      return result;
    };
    const definitions = `
      <filter id="node-drop-shadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.14" /></filter>
      <filter id="sketch-filter" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" result="noise" /><feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" /></filter>
      <filter id="node-sketch-shadow-filter" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.14" result="shadow" /><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" result="noise" /><feDisplacementMap in="shadow" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" /></filter>`;
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${minX} ${minY} ${width} ${height}" width="${width}" height="${height}">\n<defs>${definitions}</defs>\n<rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${surface}" />\n<g>${resolveTheme(edgesLayer.innerHTML)}</g>\n<g>${resolveTheme(nodesLayer.innerHTML)}</g>\n</svg>`;
  }

  function exportPNG() {
    const svgString = buildCleanSVGDocument();
    if (!svgString)
      return showToast("Kanvas masih kosong untuk diekspor.", "alert-circle");
    const image = new Image();
    const svgUrl = URL.createObjectURL(
      new Blob([svgString], { type: "image/svg+xml;charset=utf-8" }),
    );
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, image.naturalWidth || image.width) * 2;
      canvas.height = Math.max(1, image.naturalHeight || image.height) * 2;
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(svgUrl);
        showToast(
          "Browser tidak menyediakan Canvas untuk ekspor PNG.",
          "alert-circle",
        );
        return;
      }
      context.scale(2, 2);
      context.drawImage(image, 0, 0);
      URL.revokeObjectURL(svgUrl);
      canvas.toBlob((blob) => {
        if (!blob) {
          showToast("Gagal membuat file PNG.", "alert-circle");
          return;
        }
        triggerDownload(
          URL.createObjectURL(blob),
          `${state.title || "diagram"}.png`,
        );
        showToast(
          "Gambar PNG resolusi tinggi berhasil diunduh.",
          "check-circle-2",
        );
      }, "image/png");
    };
    image.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      showToast("Browser gagal merender SVG menjadi PNG.", "alert-circle");
    };
    image.src = svgUrl;
  }

  function exportSVG() {
    const svgString = buildCleanSVGDocument();
    if (!svgString)
      return showToast("Kanvas masih kosong untuk diekspor.", "alert-circle");
    triggerDownload(
      URL.createObjectURL(
        new Blob([svgString], { type: "image/svg+xml;charset=utf-8" }),
      ),
      `${state.title || "diagram"}.svg`,
    );
    showToast("Vektor SVG berhasil diunduh.", "check-circle-2");
  }

  function exportJSON() {
    const json = JSON.stringify(
      {
        title: state.title,
        pages: state.pages,
        activePageIdx: state.activePageIdx,
        darkMode: state.darkMode,
        viewPreferences: {
          showGrid: state.showGrid,
          snapToGrid: state.snapToGrid,
          smartGuides: state.smartGuides,
          sketchMode: state.sketchMode,
        },
      },
      null,
      2,
    );
    if (new Blob([json]).size > LIMITS.fileBytes) {
      showToast("Ukuran ekspor JSON melebihi batas 10 MB. Kurangi objek atau gambar pada proyek.", "alert-circle");
      return;
    }
    triggerDownload(
      URL.createObjectURL(new Blob([json], { type: "application/json" })),
      `${state.title || "diagram"}.json`,
    );
    showToast("Proyek JSON berhasil disimpan.", "check-circle-2");
  }

  function quoteSqlIdentifier(value) {
    const identifier = String(value || "").trim();
    if (!identifier || /[\u0000-\u001f]/.test(identifier))
      throw new Error("Identifier SQL tidak valid.");
    return "`" + identifier.replace(/`/g, "``") + "`";
  }

  function exportSQLDDL() {
    const pg = curPage();
    const tables = pg.nodes.filter((node) => node.type === "erd_table");
    if (tables.length === 0)
      return showToast("Tidak ada tabel ERD di halaman ini untuk diekspor ke SQL.", "alert-circle");

    try {
      const tableByQualifiedName = new Map(
        tables.map((table) => [qualifiedNameKey(table.schemaName, table.tableName), table]),
      );
      const resolveExportTable = (name, schemaName = "") => {
        if (schemaName) return tableByQualifiedName.get(qualifiedNameKey(schemaName, name)) || null;
        const candidates = tables.filter((table) => table.tableName.toLowerCase() === String(name).toLowerCase());
        return candidates.length === 1 ? candidates[0] : null;
      };
      const sqlTypeForMySQL = (rawType, tableName, columnName) => {
        const type = String(rawType || "").trim();
        const upper = type.toUpperCase();
        if (/^JSONB(?:\s*\(.*\))?$/i.test(type)) return "JSON";
        if (/^UUID$/i.test(type)) return "CHAR(36)";
        if (!/^[a-zA-Z][a-zA-Z0-9_]*(?:\s+(?:PRECISION|VARYING))?(?:\s*\((?:\s*[0-9]+\s*(?:,\s*[0-9]+\s*)?|MAX|'(?:[^'\\]|\\.)*'(?:\s*,\s*'(?:[^'\\]|\\.)*')*)\))?(?:\s+(?:WITH\s+TIME\s+ZONE|WITHOUT\s+TIME\s+ZONE|UNSIGNED|ZEROFILL))?$/i.test(type)) {
          throw new Error(`Tipe data tidak valid pada ${tableName}.${columnName}.`);
        }
        return type;
      };
      const quoteQualifiedTable = (table) =>
        table.schemaName
          ? `${quoteSqlIdentifier(table.schemaName)}.${quoteSqlIdentifier(table.tableName)}`
          : quoteSqlIdentifier(table.tableName);
      const safeTitleComment = String(state.title || "Diagram")
        .replace(/[\r\n\u0000-\u001f\u007f]/g, " ")
        .slice(0, 160);
      const lines = [`-- Skrip SQL DDL dihasilkan oleh DrawCraft (${safeTitleComment})`, ""];
      const foreignStatements = [];
      let constraintCounter = 0;

      // Semua tabel dibuat terlebih dahulu. FK dikeluarkan sebagai ALTER TABLE
      // setelahnya agar urutan node tidak memengaruhi keberhasilan eksekusi.
      tables.forEach((table) => {
        const tableName = quoteQualifiedTable(table);
        const columns = Array.isArray(table.columns) ? table.columns : [];
        if (columns.length === 0) throw new Error(`Tabel ${table.tableName} belum memiliki kolom.`);
        const primaryKeys = columns.filter((column) => column.pk).map((column) => quoteSqlIdentifier(column.name));
        const definitions = columns.map((column) => {
          const columnName = quoteSqlIdentifier(column.name);
          const type = sqlTypeForMySQL(column.type, table.tableName, column.name);
          let definition = `  ${columnName} ${type}`;
          if (column.nn && !column.pk) definition += " NOT NULL";
          if (column.uq && !column.pk) definition += " UNIQUE";
          if (column.pk && primaryKeys.length === 1) definition += " PRIMARY KEY";
          return definition;
        });
        if (primaryKeys.length > 1) definitions.push(`  PRIMARY KEY (${primaryKeys.join(", ")})`);

        (table.uniqueGroups || [])
          .filter((group) => Array.isArray(group) && group.length > 0)
          .forEach((group) => {
            const members = group.map((name) => columns.find((column) => column.name.toLowerCase() === String(name).toLowerCase())).filter(Boolean);
            if (members.length > 1) definitions.push(`  UNIQUE (${members.map((column) => quoteSqlIdentifier(column.name)).join(", ")})`);
            else if (members.length === 1 && !members[0].uq) definitions.push(`  UNIQUE (${quoteSqlIdentifier(members[0].name)})`);
          });

        const groupedForeignColumns = new Set();
        const addForeignKey = (localColumns, referenceTableName, referenceSchema, referenceColumns) => {
          const refTable = resolveExportTable(referenceTableName, referenceSchema || table.schemaName);
          if (!refTable) throw new Error(`Tabel referensi ${referenceSchema ? `${referenceSchema}.` : ""}${referenceTableName} tidak ditemukan untuk ${table.tableName}.`);
          const localNames = localColumns.map((column) => column.name);
          const refNames = localColumns.map((column, index) => referenceColumns[index] || column.refCol || "id");
          refNames.forEach((name) => {
            if (!(refTable.columns || []).some((column) => column.name.toLowerCase() === String(name).toLowerCase())) {
              throw new Error(`Kolom referensi ${refTable.tableName}.${name} tidak ditemukan.`);
            }
          });
          constraintCounter += 1;
          const constraintName = `fk_${String(table.tableName).replace(/[^a-zA-Z0-9_]/g, "_")}_${constraintCounter}`.slice(0, 64);
          foreignStatements.push(
            `ALTER TABLE ${tableName} ADD CONSTRAINT ${quoteSqlIdentifier(constraintName)} FOREIGN KEY (${localNames.map(quoteSqlIdentifier).join(", ")}) REFERENCES ${quoteQualifiedTable(refTable)} (${refNames.map(quoteSqlIdentifier).join(", ")});`,
          );
        };

        (table.foreignKeyGroups || []).forEach((group) => {
          const localColumns = (group.columns || [])
            .map((name) => columns.find((column) => column.name.toLowerCase() === String(name).toLowerCase()))
            .filter((column) => column && column.fk && column.refTable && column.refTable.toLowerCase() === String(group.refTable).toLowerCase() && String(column.refSchema || "").toLowerCase() === String(group.refSchema || "").toLowerCase());
          if (localColumns.length < 2) return;
          const refs = localColumns.map((column) => {
            const index = group.columns.findIndex((name) => name.toLowerCase() === column.name.toLowerCase());
            return group.refColumns?.[index] || column.refCol || "id";
          });
          addForeignKey(localColumns, group.refTable, group.refSchema, refs);
          localColumns.forEach((column) => groupedForeignColumns.add(column.name.toLowerCase()));
        });
        columns
          .filter((column) => column.fk && column.refTable && !groupedForeignColumns.has(column.name.toLowerCase()))
          .forEach((column) => addForeignKey([column], column.refTable, column.refSchema, [column.refCol || "id"]));

        lines.push(`CREATE TABLE ${tableName} (\n${definitions.join(",\n")}\n) ENGINE=InnoDB;\n`);
      });
      if (foreignStatements.length) lines.push("-- Relasi foreign key", ...foreignStatements, "");
      triggerDownload(
        URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/sql;charset=utf-8" })),
        `${state.title || "database"}.sql`,
      );
      showToast("Skrip SQL DDL berhasil diekspor.", "database-backup");
    } catch (error) {
      showToast(error.message || "Gagal mengekspor SQL DDL.", "alert-circle");
    }
  }

  function triggerDownload(url, filename) {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = String(filename || "download").replace(
      /[\\/:*?"<>|\u0000-\u001f]/g,
      "_",
    );
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // --- 14. AKSI MANIPULASI & MODAL GENERATOR ERD ---
  function applySavedDrawerSizes() {
    try {
      const savedLayout = JSON.parse(localStorage.getItem(LAYOUT_KEY));
      if (savedLayout) {
        if (typeof savedLayout.leftWidth === "number") {
          state.leftDrawerWidth = Math.max(
            180,
            Math.min(520, savedLayout.leftWidth),
          );
        }
        if (typeof savedLayout.rightWidth === "number") {
          state.rightDrawerWidth = Math.max(
            220,
            Math.min(520, savedLayout.rightWidth),
          );
        }
      }
    } catch (e) {}
    document.documentElement.style.setProperty(
      "--left-drawer-w",
      `${state.leftDrawerWidth}px`,
    );
    document.documentElement.style.setProperty(
      "--right-drawer-w",
      `${state.rightDrawerWidth}px`,
    );
  }

  function saveDrawerSizes() {
    try {
      localStorage.setItem(
        LAYOUT_KEY,
        JSON.stringify({
          leftWidth: state.leftDrawerWidth,
          rightWidth: state.rightDrawerWidth,
        }),
      );
    } catch (e) {}
  }

  function initDrawerResizers() {
    const leftDrawer = document.getElementById("left-drawer");
    const rightDrawer = document.getElementById("right-drawer");
    const leftResizer = document.getElementById("left-resizer");
    const rightResizer = document.getElementById("right-resizer");
    const widthBadge = document.getElementById("resize-width-badge");

    let activeSide = null;
    let startX = 0;
    let startW = 0;

    function startResize(side, clientX, clientY) {
      activeSide = side;
      startX = clientX;
      if (side === "left") {
        startW = leftDrawer.getBoundingClientRect().width;
        leftDrawer.classList.add("resizing");
        leftResizer.classList.add("active");
      } else {
        startW = rightDrawer.getBoundingClientRect().width;
        rightDrawer.classList.add("resizing");
        rightResizer.classList.add("active");
      }
      document.body.style.cursor = "col-resize";
      updateBadge(startW, clientX, clientY);
      widthBadge.style.display = "block";
    }

    function updateBadge(w, clientX, clientY) {
      widthBadge.textContent = `${Math.round(w)} px`;
      widthBadge.style.left = `${Math.min(window.innerWidth - 75, Math.max(12, clientX + 12))}px`;
      widthBadge.style.top = `${Math.max(54, clientY - 14)}px`;
    }

    function moveResize(clientX, clientY) {
      if (!activeSide) return;
      const maxAllowed =
        window.innerWidth <= 1024 ? Math.floor(window.innerWidth * 0.86) : 520;
      if (activeSide === "left") {
        const nextW = Math.max(
          180,
          Math.min(maxAllowed, startW + (clientX - startX)),
        );
        state.leftDrawerWidth = Math.round(nextW);
        document.documentElement.style.setProperty(
          "--left-drawer-w",
          `${state.leftDrawerWidth}px`,
        );
        updateBadge(state.leftDrawerWidth, clientX, clientY);
      } else {
        const nextW = Math.max(
          220,
          Math.min(maxAllowed, startW + (startX - clientX)),
        );
        state.rightDrawerWidth = Math.round(nextW);
        document.documentElement.style.setProperty(
          "--right-drawer-w",
          `${state.rightDrawerWidth}px`,
        );
        updateBadge(state.rightDrawerWidth, clientX, clientY);
      }
    }

    function endResize() {
      if (!activeSide) return;
      leftDrawer.classList.remove("resizing");
      rightDrawer.classList.remove("resizing");
      leftResizer.classList.remove("active");
      rightResizer.classList.remove("active");
      document.body.style.cursor = "";
      widthBadge.style.display = "none";
      activeSide = null;
      saveDrawerSizes();
    }

    // Mouse events
    leftResizer.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      startResize("left", e.clientX, e.clientY);
    });
    rightResizer.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      startResize("right", e.clientX, e.clientY);
    });
    window.addEventListener("mousemove", (e) =>
      moveResize(e.clientX, e.clientY),
    );
    window.addEventListener("mouseup", endResize);

    // Touch events
    leftResizer.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          e.preventDefault();
          startResize("left", e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: false },
    );
    rightResizer.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          e.preventDefault();
          startResize("right", e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: false },
    );
    window.addEventListener(
      "touchmove",
      (e) => {
        if (activeSide && e.touches.length === 1) {
          e.preventDefault();
          moveResize(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: false },
    );
    window.addEventListener("touchend", endResize);

    // Double click reset ke lebar standar
    leftResizer.addEventListener("dblclick", () => {
      state.leftDrawerWidth = 260;
      document.documentElement.style.setProperty("--left-drawer-w", "260px");
      saveDrawerSizes();
      showToast("Lebar sidebar kiri direset ke 260 px", "panel-left");
    });
    rightResizer.addEventListener("dblclick", () => {
      state.rightDrawerWidth = 290;
      document.documentElement.style.setProperty("--right-drawer-w", "290px");
      saveDrawerSizes();
      showToast("Lebar panel kanan direset ke 290 px", "panel-right");
    });
  }

  function cloneSelectedNodes(sourceNodes, sourceEdges, offsetX, offsetY) {
    const selectedIds = new Set(sourceNodes.map((node) => node.id));
    const idMap = new Map();
    const tableNameMap = new Map();
    const existingNames = new Set(
      curPage()
        .nodes.filter((node) => node.type === "erd_table")
        .map((node) => node.tableName.toLowerCase()),
    );
    const clonedNodes = sourceNodes.map((source) => {
      let tableName = source.tableName;
      if (source.type === "erd_table") {
        const baseName = `${source.tableName || "tabel"}_copy`;
        tableName = baseName;
        let suffix = 2;
        while (existingNames.has(tableName.toLowerCase()))
          tableName = `${baseName}_${suffix++}`;
        existingNames.add(tableName.toLowerCase());
        tableNameMap.set(String(source.tableName).toLowerCase(), tableName);
      }
      const clone = createDefaultNode({
        ...source,
        id: undefined,
        x: source.x + offsetX,
        y: source.y + offsetY,
        tableName,
        text: source.type === "erd_table" ? tableName : source.text,
      });
      idMap.set(source.id, clone.id);
      return clone;
    });
    clonedNodes.forEach((clone) => {
      (clone.columns || []).forEach((column) => {
        if (column.refTable && tableNameMap.has(column.refTable.toLowerCase()))
          column.refTable = tableNameMap.get(column.refTable.toLowerCase());
      });
      (clone.foreignKeyGroups || []).forEach((group) => {
        if (group.refTable && tableNameMap.has(group.refTable.toLowerCase()))
          group.refTable = tableNameMap.get(group.refTable.toLowerCase());
      });
    });
    const clonedEdges = sourceEdges
      .filter(
        (edge) => selectedIds.has(edge.source) && selectedIds.has(edge.target),
      )
      .map((edge) =>
        createDefaultEdge({
          ...edge,
          id: undefined,
          source: idMap.get(edge.source),
          target: idMap.get(edge.target),
          erdRelationKey: edge.erdRelationKey
            ? `${idMap.get(edge.source)}:${idMap.get(edge.target)}:${edge.label}`
            : null,
        }),
      );
    return { nodes: clonedNodes, edges: clonedEdges };
  }

  function duplicateSelection() {
    const pg = curPage();
    if (state.selectedNodeIds.length === 0) return;
    const selected = pg.nodes.filter((node) =>
      state.selectedNodeIds.includes(node.id),
    );
    const cloned = cloneSelectedNodes(selected, pg.edges, 24, 24);
    if (pg.nodes.length + cloned.nodes.length > LIMITS.nodesPerPage || pg.edges.length + cloned.edges.length > LIMITS.edgesPerPage) {
      showToast("Duplikasi dibatalkan: batas objek atau konektor halaman akan terlampaui.", "alert-circle");
      return;
    }
    pg.nodes.push(...cloned.nodes);
    pg.edges.push(...cloned.edges);
    syncERDRelationships(pg);
    state.selectedNodeIds = cloned.nodes.map((node) => node.id);
    state.selectedEdgeId = null;
    pushHistory();
    renderAll();
  }

  function copySelection() {
    const pg = curPage();
    const selectedIds = new Set(state.selectedNodeIds);
    clipboardNodes = pg.nodes
      .filter((node) => selectedIds.has(node.id))
      .map((node) => JSON.parse(JSON.stringify(node)));
    clipboardEdges = pg.edges
      .filter(
        (edge) => selectedIds.has(edge.source) && selectedIds.has(edge.target),
      )
      .map((edge) => JSON.parse(JSON.stringify(edge)));
    if (clipboardNodes.length > 0)
      showToast(
        `${clipboardNodes.length} objek dan ${clipboardEdges.length} konektor disalin.`,
        "copy",
      );
  }

  function pasteSelection() {
    if (clipboardNodes.length === 0) return;
    const pg = curPage();
    const cloned = cloneSelectedNodes(clipboardNodes, clipboardEdges, 30, 30);
    if (pg.nodes.length + cloned.nodes.length > LIMITS.nodesPerPage || pg.edges.length + cloned.edges.length > LIMITS.edgesPerPage) {
      showToast("Paste dibatalkan: batas objek atau konektor halaman akan terlampaui.", "alert-circle");
      return;
    }
    pg.nodes.push(...cloned.nodes);
    pg.edges.push(...cloned.edges);
    syncERDRelationships(pg);
    state.selectedNodeIds = cloned.nodes.map((node) => node.id);
    state.selectedEdgeId = null;
    pushHistory();
    renderAll();
  }

  function bringToFront() {
    const pg = curPage();
    if (state.selectedNodeIds.length === 0) return;
    const set = new Set(state.selectedNodeIds);
    pg.nodes = [
      ...pg.nodes.filter((n) => !set.has(n.id)),
      ...pg.nodes.filter((n) => set.has(n.id)),
    ];
    pushHistory();
    renderCanvas();
  }

  function sendToBack() {
    const pg = curPage();
    if (state.selectedNodeIds.length === 0) return;
    const set = new Set(state.selectedNodeIds);
    pg.nodes = [
      ...pg.nodes.filter((n) => set.has(n.id)),
      ...pg.nodes.filter((n) => !set.has(n.id)),
    ];
    pushHistory();
    renderCanvas();
  }

  function clearForeignKeyForManagedEdge(page, edge) {
    if (!edge?.erdRelationKey) return;
    const child = page.nodes.find((node) => node.id === edge.target && node.type === "erd_table");
    if (!child) return;
    const relationColumnName = edge.erdColumnName ||
      (edge.erdRelationKey ? String(edge.erdRelationKey).split(":").slice(2).join(":") : edge.label);
    const column = (child.columns || []).find(
      (item) => String(item.name).toLowerCase() === String(relationColumnName).toLowerCase(),
    );
    if (!column) return;
    column.fk = false;
    column.refTable = null;
    column.refSchema = "";
    column.refCol = "id";
    child.foreignKeyGroups = (child.foreignKeyGroups || [])
      .map((group) => {
        const keep = (group.columns || []).filter(
          (name) => String(name).toLowerCase() !== String(column.name).toLowerCase(),
        );
        return { ...group, columns: keep };
      })
      .filter((group) => group.columns.length > 1);
  }

  function removeReferencesToDeletedTables(page, deletedTables) {
    if (!deletedTables.length) return;
    const deletedKeys = new Set(
      deletedTables.map((node) => qualifiedNameKey(node.schemaName, node.tableName)),
    );
    page.nodes
      .filter((node) => node.type === "erd_table")
      .forEach((node) => {
        (node.columns || []).forEach((column) => {
          if (column.refTable && deletedKeys.has(qualifiedNameKey(column.refSchema || node.schemaName, column.refTable))) {
            column.fk = false;
            column.refTable = null;
            column.refSchema = "";
            column.refCol = "id";
          }
        });
        node.foreignKeyGroups = (node.foreignKeyGroups || [])
          .filter((group) => !deletedKeys.has(qualifiedNameKey(group.refSchema || node.schemaName, group.refTable)));
      });
  }

  function deleteSelection() {
    const pg = curPage();
    if (state.selectedNodeIds.length > 0) {
      const delSet = new Set(state.selectedNodeIds);
      const deletedTables = pg.nodes.filter(
        (node) => delSet.has(node.id) && node.type === "erd_table",
      );
      pg.nodes = pg.nodes.filter((n) => !delSet.has(n.id));
      removeReferencesToDeletedTables(pg, deletedTables);
      pg.edges = pg.edges.filter(
        (e) => !delSet.has(e.source) && !delSet.has(e.target),
      );
      syncERDRelationships(pg);
      state.selectedNodeIds = [];
      pushHistory();
      renderAll();
    } else if (state.selectedEdgeId) {
      const selectedEdge = pg.edges.find((edge) => edge.id === state.selectedEdgeId);
      if (selectedEdge) clearForeignKeyForManagedEdge(pg, selectedEdge);
      pg.edges = pg.edges.filter((e) => e.id !== state.selectedEdgeId);
      state.selectedEdgeId = null;
      syncERDRelationships(pg);
      pushHistory();
      renderAll();
    }
  }

  function fitToScreen() {
    const pg = curPage();
    if (pg.nodes.length === 0) {
      pg.panX = 30;
      pg.panY = 20;
      pg.zoom = 1;
      renderCanvas();
      persistState();
      return;
    }
    const rect = stageEl.getBoundingClientRect();
    const nodeById = new Map(pg.nodes.map((node) => [node.id, node]));
    const bounds = pg.nodes.map((node) => {
      let maxY = node.y + node.h;
      if (node.type === "actor") {
        const maxChars = Math.max(
          4,
          Math.floor((node.w - 18) / (node.fontSize * 0.56)),
        );
        const lineCount = wrapSvgText(node.text || "", maxChars).length;
        maxY +=
          14 +
          node.fontSize * 0.85 +
          Math.max(0, lineCount - 1) * node.fontSize * 1.26;
      }
      return { minX: node.x, minY: node.y, maxX: node.x + node.w, maxY };
    });
    pg.edges.forEach((edge) => {
      const source = nodeById.get(edge.source);
      const target = nodeById.get(edge.target);
      if (!source || !target) return;
      const p1 = getPortPoint(source, edge.sourcePort);
      const p2 = getPortPoint(target, edge.targetPort);
      const geometry = computeEdgePath(edge, p1, p2);
      const points = [p1, p2, { x: geometry.midX, y: geometry.midY }];
      if (edge.routing === "curved") {
        const distance = Math.max(
          48,
          Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.42,
        );
        points.push(
          { x: p1.x + p1.dx * distance, y: p1.y + p1.dy * distance },
          { x: p2.x + p2.dx * distance, y: p2.y + p2.dy * distance },
        );
      } else if (edge.routing !== "straight") {
        points.push(
          { x: p1.x + p1.dx * 26, y: p1.y + p1.dy * 26 },
          { x: p2.x + p2.dx * 26, y: p2.y + p2.dy * 26 },
        );
      }
      const arrowPad =
        edge.arrow === "erd-1n" || edge.arrow === "erd-11"
          ? 28
          : edge.arrow === "arrow" || edge.arrow === "both"
            ? 14
            : 2;
      bounds.push({
        minX: Math.min(...points.map((point) => point.x)) - arrowPad,
        minY: Math.min(...points.map((point) => point.y)) - arrowPad,
        maxX: Math.max(...points.map((point) => point.x)) + arrowPad,
        maxY: Math.max(...points.map((point) => point.y)) + arrowPad,
      });
      if (edge.label) {
        const labelWidth = edge.label.length * 3.6 + 9;
        bounds.push({
          minX: geometry.midX - labelWidth,
          minY: geometry.midY - 12,
          maxX: geometry.midX + labelWidth,
          maxY: geometry.midY + 12,
        });
      }
    });
    const minX = Math.min(...bounds.map((item) => item.minX));
    const minY = Math.min(...bounds.map((item) => item.minY));
    const maxX = Math.max(...bounds.map((item) => item.maxX));
    const maxY = Math.max(...bounds.map((item) => item.maxY));
    const cw = Math.max(100, maxX - minX + 90);
    const ch = Math.max(100, maxY - minY + 90);
    pg.zoom = Math.max(
      0.3,
      Math.min(1.25, Math.min(rect.width / cw, rect.height / ch)),
    );
    pg.panX = (rect.width - (maxX - minX) * pg.zoom) / 2 - minX * pg.zoom;
    pg.panY = (rect.height - (maxY - minY) * pg.zoom) / 2 - minY * pg.zoom;
    renderCanvas();
    persistState();
  }

  function setActiveTool(tool) {
    state.activeTool = tool;
    document
      .getElementById("tool-select")
      .classList.toggle("active", tool === "select");
    document
      .getElementById("tool-pan")
      .classList.toggle("active", tool === "pan");
    document
      .getElementById("tool-text")
      .classList.toggle("active", tool === "text");
    document
      .getElementById("tool-connect")
      .classList.toggle("active", tool === "connect");

    svgEl.classList.remove("cursor-grab", "cursor-crosshair");
    if (tool === "pan") svgEl.classList.add("cursor-grab");
    if (tool === "text" || tool === "connect")
      svgEl.classList.add("cursor-crosshair");
  }

  // Responsif Drawer Mobile/Tablet & Desktop Toggle
  function toggleLeftDrawer() {
    if (window.innerWidth <= 1024) {
      const ld = document.getElementById("left-drawer");
      const rd = document.getElementById("right-drawer");
      const bd = document.getElementById("drawer-backdrop");
      rd.classList.remove("mobile-open");
      const willOpen = !ld.classList.contains("mobile-open");
      ld.classList.toggle("mobile-open", willOpen);
      bd.classList.toggle("visible", willOpen);
    } else {
      state.leftDrawerOpen = !state.leftDrawerOpen;
      document
        .getElementById("left-drawer")
        .classList.toggle("collapsed", !state.leftDrawerOpen);
    }
  }

  function toggleRightDrawer() {
    if (window.innerWidth <= 1024) {
      const ld = document.getElementById("left-drawer");
      const rd = document.getElementById("right-drawer");
      const bd = document.getElementById("drawer-backdrop");
      ld.classList.remove("mobile-open");
      const willOpen = !rd.classList.contains("mobile-open");
      rd.classList.toggle("mobile-open", willOpen);
      bd.classList.toggle("visible", willOpen);
    } else {
      state.rightDrawerOpen = !state.rightDrawerOpen;
      document
        .getElementById("right-drawer")
        .classList.toggle("collapsed", !state.rightDrawerOpen);
    }
  }

  function closeMobileDrawers() {
    document.getElementById("left-drawer").classList.remove("mobile-open");
    document.getElementById("right-drawer").classList.remove("mobile-open");
    document.getElementById("drawer-backdrop").classList.remove("visible");
  }

  function closeAllPopovers() {
    document
      .querySelectorAll(".dropdown-popover")
      .forEach((p) => p.classList.remove("open"));
    ctxMenu.classList.remove("open");
  }

  let toastTimer = null;
  function showToast(msg, iconName = "info") {
    const el = document.getElementById("toast-notification");
    document.getElementById("toast-text").textContent = msg;
    document.getElementById("toast-icon").setAttribute("data-lucide", iconName);
    refreshIcons();
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
  }

  function renderAll() {
    renderCanvas();
    renderInspector();
    renderPagesBar();
  }

  // --- MODAL GENERATOR ERD ---
  const erdModal = document.getElementById("erd-modal");
  const sqlInput = document.getElementById("sql-input-area");
  const sqlGutter = document.getElementById("sql-gutter");

  function updateERDPreview() {
    const lines = sqlInput.value.split("\n").length;
    sqlGutter.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join(
      "<br/>",
    );
    const autoFk = document.getElementById("chk-auto-fk").checked;
    const parsed = parseDatabaseSchema(sqlInput.value, autoFk);
    document.getElementById("erd-preview-stats").textContent = parsed.tables
      .length
      ? `Pratinjau: ${parsed.tables.length} Tabel, ${parsed.totalCols} Kolom, ${parsed.relations.length} Relasi`
      : "Belum ada tabel valid. Periksa sintaks SQL atau DBML.";
  }

  sqlInput.addEventListener("input", updateERDPreview);
  sqlInput.addEventListener("scroll", () => {
    sqlGutter.scrollTop = sqlInput.scrollTop;
  });
  document
    .getElementById("chk-auto-fk")
    .addEventListener("change", updateERDPreview);

  document.getElementById("btn-open-erd").onclick = () => {
    closeAllPopovers();
    if (!sqlInput.value.trim()) sqlInput.value = DB_PRESETS.ecommerce;
    updateERDPreview();
    erdModal.classList.add("open");
    refreshIcons();
    sqlInput.focus();
  };

  function closeERDModal() {
    erdModal.classList.remove("open");
    document.getElementById("btn-open-erd").focus();
  }

  document.getElementById("btn-close-erd").onclick = closeERDModal;
  document.getElementById("btn-cancel-erd").onclick = closeERDModal;
  erdModal.addEventListener("click", (event) => {
    if (event.target === erdModal) closeERDModal();
  });

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.onclick = () => {
      sqlInput.value = DB_PRESETS[btn.dataset.preset] || "";
      updateERDPreview();
    };
  });

  document.getElementById("btn-submit-erd").onclick = () => {
    const autoFk = document.getElementById("chk-auto-fk").checked;
    const targetMode = document.getElementById("sel-erd-target").value;
    const headerCol = document.getElementById("sel-erd-color").value;

    const parsed = parseDatabaseSchema(sqlInput.value, autoFk);
    if (parsed.tables.length > LIMITS.nodesPerPage) {
      showToast(`Skema melebihi batas ${LIMITS.nodesPerPage} tabel per halaman.`, "alert-circle");
      return;
    }
    const oversizedTable = parsed.tables.find((table) => table.columns.length > LIMITS.columnsPerTable);
    if (oversizedTable) {
      showToast(`Tabel ${oversizedTable.schemaName ? `${oversizedTable.schemaName}.` : ""}${oversizedTable.name} melebihi batas ${LIMITS.columnsPerTable} kolom.`, "alert-circle");
      return;
    }
    if (parsed.relations.length > LIMITS.edgesPerPage) {
      showToast(`Skema melebihi batas ${LIMITS.edgesPerPage} relasi per halaman.`, "alert-circle");
      return;
    }
    const graph = buildERDGraph(parsed, headerCol);

    if (!graph || graph.nodes.length === 0) {
      showToast(
        "Tidak ditemukan definisi tabel valid pada skema.",
        "alert-circle",
      );
      return;
    }

    if (targetMode === "newpage") {
      if (state.pages.length >= LIMITS.pages) {
        showToast(`Maksimal ${LIMITS.pages} halaman dalam satu proyek.`, "alert-circle");
        return;
      }
      state.pages.push({
        id: "pg_" + Date.now(),
        name: `ERD-${state.pages.length + 1}`,
        panX: 30,
        panY: 20,
        zoom: 1,
        nodes: graph.nodes,
        edges: graph.edges,
      });
      state.activePageIdx = state.pages.length - 1;
    } else {
      const pg = curPage();
      pg.nodes = graph.nodes;
      pg.edges = graph.edges;
    }

    state.selectedNodeIds = [];
    state.selectedEdgeId = null;
    closeERDModal();
    pushHistory();
    renderAll();
    fitToScreen();
    showToast(
      `Diagram ERD berhasil dibuat (${graph.nodes.length} tabel, ${graph.edges.length} relasi)!`,
      "sparkles",
    );
  };

  // --- 15. BINDING EVENT TOMBOL HEADER, TOOLBAR, & KEYBOARD ---
  function bindPopover(btnId, popId) {
    document.getElementById(btnId).onclick = (e) => {
      e.stopPropagation();
      const pop = document.getElementById(popId);
      const wasOpen = pop.classList.contains("open");
      closeAllPopovers();
      if (!wasOpen) pop.classList.add("open");
    };
  }

  bindPopover("btn-menu-file", "pop-file");
  bindPopover("btn-menu-edit", "pop-edit");
  bindPopover("btn-menu-view", "pop-view");
  bindPopover("btn-menu-tpl", "pop-tpl");
  bindPopover("btn-hdr-export", "pop-export");

  document.getElementById("doc-title-input").onchange = (e) => {
    state.title = e.target.value.trim() || "Diagram_Baru";
    e.target.value = state.title;
    pushHistory();
  };

  // File Menu
  document.getElementById("act-new-doc").onclick = () => {
    closeAllPopovers();
    storageLoadBlocked = false;
    const pg = curPage();
    pg.nodes = [];
    pg.edges = [];
    state.selectedNodeIds = [];
    state.selectedEdgeId = null;
    pushHistory();
    renderAll();
    showToast("Kanvas baru siap digunakan.", "file-plus-2");
  };
  document.getElementById("act-import-json").onclick = () => {
    closeAllPopovers();
    document.getElementById("file-import-input").click();
  };
  document.getElementById("act-exp-png").onclick = () => {
    closeAllPopovers();
    exportPNG();
  };
  document.getElementById("act-exp-svg").onclick = () => {
    closeAllPopovers();
    exportSVG();
  };
  document.getElementById("act-exp-json").onclick = () => {
    closeAllPopovers();
    exportJSON();
  };
  document.getElementById("act-exp-sql").onclick = () => {
    closeAllPopovers();
    exportSQLDDL();
  };

  document.getElementById("qexp-png").onclick = () => {
    closeAllPopovers();
    exportPNG();
  };
  document.getElementById("qexp-svg").onclick = () => {
    closeAllPopovers();
    exportSVG();
  };
  document.getElementById("qexp-sql").onclick = () => {
    closeAllPopovers();
    exportSQLDDL();
  };
  document.getElementById("qexp-json").onclick = () => {
    closeAllPopovers();
    exportJSON();
  };

  document.getElementById("file-import-input").onchange = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (file.size > LIMITS.fileBytes) {
      showToast("Ukuran file JSON maksimal 10 MB.", "alert-circle");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      try {
        const parsed = JSON.parse(loadEvent.target.result);
        const project = normalizeProject(parsed);
        storageLoadBlocked = false;
        state.title = project.title;
        state.pages = project.pages;
        state.pages.forEach(syncERDRelationships);
        state.activePageIdx = project.activePageIdx;
        state.darkMode = project.darkMode;
        state.showGrid = project.viewPreferences.showGrid;
        state.snapToGrid = project.viewPreferences.snapToGrid;
        state.smartGuides = project.viewPreferences.smartGuides;
        state.sketchMode = project.viewPreferences.sketchMode;
        document.getElementById("doc-title-input").value = state.title;
        document.body.classList.toggle("dark-mode", state.darkMode);
        document.documentElement.dataset.theme = state.darkMode
          ? "dark"
          : "light";
        document
          .getElementById("theme-icon")
          .setAttribute("data-lucide", state.darkMode ? "sun" : "moon");
        state.selectedNodeIds = [];
        state.selectedEdgeId = null;
        state.history = [];
        state.historyIdx = -1;
        pushHistory();
        renderAll();
        refreshIcons();
        showToast(
          "Proyek JSON berhasil dimuat dan divalidasi.",
          "check-circle-2",
        );
      } catch (error) {
        showToast(
          error.message || "Format file JSON tidak valid.",
          "alert-circle",
        );
      }
    };
    reader.onerror = () =>
      showToast("File JSON tidak dapat dibaca.", "alert-circle");
    reader.readAsText(file);
    event.target.value = "";
  };

  // Edit & View Menu
  document.getElementById("act-undo").onclick = () => {
    closeAllPopovers();
    undo();
  };
  document.getElementById("act-redo").onclick = () => {
    closeAllPopovers();
    redo();
  };
  document.getElementById("act-duplicate").onclick = () => {
    closeAllPopovers();
    duplicateSelection();
  };
  document.getElementById("act-delete").onclick = () => {
    closeAllPopovers();
    deleteSelection();
  };
  document.getElementById("act-select-all").onclick = () => {
    closeAllPopovers();
    state.selectedNodeIds = curPage().nodes.map((n) => n.id);
    renderAll();
  };

  document.getElementById("act-toggle-grid").onclick = () => {
    closeAllPopovers();
    state.showGrid = !state.showGrid;
    persistState();
    renderAll();
  };
  document.getElementById("act-toggle-guides").onclick = () => {
    closeAllPopovers();
    state.smartGuides = !state.smartGuides;
    persistState();
    renderInspector();
  };
  document.getElementById("act-toggle-sketch").onclick = () => {
    closeAllPopovers();
    state.sketchMode = !state.sketchMode;
    persistState();
    document
      .getElementById("tb-sketch")
      .classList.toggle("active", state.sketchMode);
    renderAll();
  };
  document.getElementById("act-fit-screen").onclick = () => {
    closeAllPopovers();
    fitToScreen();
  };
  document.getElementById("act-view-left").onclick = () => {
    closeAllPopovers();
    toggleLeftDrawer();
  };
  document.getElementById("act-view-right").onclick = () => {
    closeAllPopovers();
    toggleRightDrawer();
  };

  // Template Menu
  document.querySelectorAll("#pop-tpl [data-tpl]").forEach((btn) => {
    btn.onclick = () => {
      closeAllPopovers();
      loadTemplate(btn.dataset.tpl, false);
      fitToScreen();
      showToast("Template berhasil dimuat!", "sparkles");
    };
  });

  // Theme Toggle
  document.getElementById("btn-theme-toggle").onclick = () => {
    state.darkMode = !state.darkMode;
    document.body.classList.toggle("dark-mode", state.darkMode);
    document.documentElement.dataset.theme = state.darkMode ? "dark" : "light";
    document
      .getElementById("theme-icon")
      .setAttribute("data-lucide", state.darkMode ? "sun" : "moon");
    refreshIcons();
    persistState();
    renderCanvas();
  };

  // Drawer Toggles
  document.getElementById("btn-toggle-left-drawer").onclick = toggleLeftDrawer;
  document.getElementById("btn-toggle-right-drawer").onclick =
    toggleRightDrawer;
  document.getElementById("btn-close-left-mobile").onclick = closeMobileDrawers;
  document.getElementById("btn-close-right-mobile").onclick =
    closeMobileDrawers;
  document.getElementById("drawer-backdrop").onclick = closeMobileDrawers;

  // Secondary Toolbar Tools
  document.getElementById("tool-select").onclick = () =>
    setActiveTool("select");
  document.getElementById("tool-pan").onclick = () => setActiveTool("pan");
  document.getElementById("tool-text").onclick = () => setActiveTool("text");
  document.getElementById("tool-connect").onclick = () =>
    setActiveTool("connect");

  function updateEdgeProperty(prop, val) {
    const pg = curPage();
    if (state.selectedEdgeId) {
      const ed = pg.edges.find((e) => e.id === state.selectedEdgeId);
      if (ed) {
        ed[prop] = val;
        pushHistory();
        renderAll();
      }
    } else {
      showToast("Pilih konektor di kanvas terlebih dahulu.", "info");
    }
  }

  document.getElementById("route-orthogonal").onclick = () =>
    updateEdgeProperty("routing", "orthogonal");
  document.getElementById("route-straight").onclick = () =>
    updateEdgeProperty("routing", "straight");
  document.getElementById("route-curved").onclick = () =>
    updateEdgeProperty("routing", "curved");

  document.getElementById("arrow-arrow").onclick = () =>
    updateEdgeProperty("arrow", "arrow");
  document.getElementById("arrow-both").onclick = () =>
    updateEdgeProperty("arrow", "both");
  document.getElementById("arrow-none").onclick = () =>
    updateEdgeProperty("arrow", "none");
  document.getElementById("arrow-erd-1n").onclick = () =>
    updateEdgeProperty("arrow", "erd-1n");
  document.getElementById("arrow-erd-11").onclick = () =>
    updateEdgeProperty("arrow", "erd-11");

  document.getElementById("tb-undo").onclick = undo;
  document.getElementById("tb-redo").onclick = redo;
  document.getElementById("tb-duplicate").onclick = duplicateSelection;
  document.getElementById("tb-front").onclick = bringToFront;
  document.getElementById("tb-back").onclick = sendToBack;
  document.getElementById("tb-sketch").onclick = () => {
    state.sketchMode = !state.sketchMode;
    persistState();
    document
      .getElementById("tb-sketch")
      .classList.toggle("active", state.sketchMode);
    renderCanvas();
  };
  document.getElementById("tb-delete").onclick = deleteSelection;

  // Context Menu Actions
  document.getElementById("ctx-duplicate").onclick = () => {
    closeAllPopovers();
    duplicateSelection();
  };
  document.getElementById("ctx-copy").onclick = () => {
    closeAllPopovers();
    copySelection();
  };
  document.getElementById("ctx-paste").onclick = () => {
    closeAllPopovers();
    pasteSelection();
  };
  document.getElementById("ctx-scratchpad").onclick = () => {
    closeAllPopovers();
    saveSelectionToScratchpad();
  };
  document.getElementById("ctx-front").onclick = () => {
    closeAllPopovers();
    bringToFront();
  };
  document.getElementById("ctx-back").onclick = () => {
    closeAllPopovers();
    sendToBack();
  };
  document.getElementById("ctx-delete").onclick = () => {
    closeAllPopovers();
    deleteSelection();
  };

  // Bottom Zoom Controls
  document.getElementById("btn-zoom-in").onclick = () => {
    const pg = curPage();
    pg.zoom = Math.min(3.0, pg.zoom + 0.15);
    renderCanvas();
    persistState();
  };
  document.getElementById("btn-zoom-out").onclick = () => {
    const pg = curPage();
    pg.zoom = Math.max(0.25, pg.zoom - 0.15);
    renderCanvas();
    persistState();
  };
  document.getElementById("btn-zoom-fit").onclick = fitToScreen;

  // Search Input & Clear
  document.getElementById("shape-search-input").oninput = renderLeftDrawer;
  document.getElementById("btn-clear-search").onclick = () => {
    document.getElementById("shape-search-input").value = "";
    renderLeftDrawer();
  };

  // Inspector Tabs
  document.querySelectorAll(".insp-tab").forEach((tab) => {
    tab.onclick = () => {
      document
        .querySelectorAll(".insp-tab")
        .forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.activeInspectorTab = tab.dataset.tab;
      renderInspector();
    };
  });

  // Keyboard Shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && erdModal.classList.contains("open")) {
      closeERDModal();
      return;
    }
    if (e.key === "Tab" && erdModal.classList.contains("open")) {
      const focusable = Array.from(
        erdModal.querySelectorAll(
          'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    const activeTag = document.activeElement && document.activeElement.tagName;
    if (
      ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(activeTag) ||
      document.activeElement?.isContentEditable
    )
      return;

    if (e.key === "F2") {
      e.preventDefault();
      const selectedNode = curPage().nodes.find((node) => node.id === state.selectedNodeIds[0]);
      if (selectedNode) openInlineEditor(selectedNode, "node");
      return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      state.spaceHeld = true;
      svgEl.classList.add("cursor-grab");
    } else if (e.key.toLowerCase() === "v") setActiveTool("select");
    else if (e.key.toLowerCase() === "h") setActiveTool("pan");
    else if (e.key.toLowerCase() === "t") setActiveTool("text");
    else if (e.key.toLowerCase() === "c" && !e.ctrlKey && !e.metaKey)
      setActiveTool("connect");
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      redo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
      e.preventDefault();
      duplicateSelection();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c") {
      e.preventDefault();
      copySelection();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v") {
      e.preventDefault();
      pasteSelection();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      state.selectedNodeIds = curPage().nodes.map((n) => n.id);
      renderAll();
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      deleteSelection();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") {
      state.spaceHeld = false;
      if (state.activeTool !== "pan") svgEl.classList.remove("cursor-grab");
    }
  });

  window.addEventListener("click", closeAllPopovers);

  window.onload = function () {
    initWorkspace();
    initDrawerResizers();
    renderLeftDrawer();
    renderAll();
    refreshIcons();
  };
})();
