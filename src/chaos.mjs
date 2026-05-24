import http from "node:http";
import { faker } from "@faker-js/faker";
import getPort from "get-port";
import { parseArgs } from "node:util";
import { json2csv } from "json-2-csv";

const { values } = parseArgs({
  options: {
    port: {
      type: "string",
      short: "p",
      default: "4000",
    },
  },
});

// Set seed for determinism - ensures the data is the same every run
faker.seed(42);

const TOTAL_ITEMS = 5000;
const ITEMS_PER_PAGE = 100;
const REQUEST_INTERVAL_MS = 5000;
let lastRequestTime = 0;
let processing = false;

// Pre-generate data to simulate a consistent backend state
const mockDatabase = Array.from({ length: TOTAL_ITEMS }, () => {
  const lastUpdated = faker.date.recent();
  return {
    id: faker.helpers.weightedArrayElement([
      { value: faker.string.uuid(), weight: 100 },
      { value: String(faker.number.int()), weight: 1 },
    ]),
    name: faker.company.name(),
    currency: faker.helpers.weightedArrayElement([
      { value: faker.finance.currencyCode(), weight: 10 },
      { value: null, weight: 1 },
    ]),
    price: faker.helpers.weightedArrayElement([
      { value: faker.number.float({ min: 100, max: 1_000_000 }), weight: 10 },
      {
        value: Intl.NumberFormat("en-US").format(
          faker.number.float({ min: 100, max: 1_000_000 }),
        ),
        weight: 1,
      },
    ]),
    website: faker.helpers.weightedArrayElement([
      { value: faker.internet.url(), weight: 50 },
      {
        value: [faker.internet.url(), faker.internet.url()].join(", "),
        weight: 1,
      },
      { value: faker.internet.domainName(), weight: 1 },
      { value: null, weight: 1 },
    ]),
    last_updated: faker.helpers.weightedArrayElement([
      { value: lastUpdated.toISOString(), weight: 98 },
      { value: "1970-01-01", weight: 1 },
    ]),
    // Fields with intentional sparsity and type chaos
    category: faker.helpers.weightedArrayElement([
      { value: faker.commerce.department(), weight: 90 },
      { value: undefined, weight: 10 },
    ]),
    commission_rate: faker.helpers.weightedArrayElement([
      { value: faker.number.float({ min: 0, max: 0.99, fractionDigits: 4 }), weight: 80 },
      { value: faker.number.float({ min: 1.01, max: 2.0, fractionDigits: 4 }), weight: 5 },
      { value: undefined, weight: 15 },
    ]),
    status: faker.helpers.weightedArrayElement([
      { value: faker.helpers.arrayElement(["active", "inactive", "suspended"]), weight: 92 },
      { value: faker.helpers.arrayElement([0, 1]), weight: 3 },
      { value: undefined, weight: 5 },
    ]),
    contact_email: faker.helpers.weightedArrayElement([
      { value: faker.internet.email(), weight: 75 },
      { value: faker.word.words(2).replace(/\s+/g, ""), weight: 5 },
      { value: undefined, weight: 20 },
    ]),
    tags: faker.helpers.weightedArrayElement([
      {
        value: Array.from(
          { length: faker.number.int({ min: 1, max: 5 }) },
          () => faker.commerce.productAdjective(),
        ),
        weight: 85,
      },
      {
        value: [
          faker.commerce.productAdjective(),
          faker.commerce.productAdjective(),
        ].join(", "),
        weight: 5,
      },
      { value: undefined, weight: 10 },
    ]),
    country_code: faker.helpers.weightedArrayElement([
      { value: faker.location.countryCode("alpha-2"), weight: 87 },
      { value: faker.string.alpha({ length: 3, casing: "upper" }), weight: 3 },
      { value: undefined, weight: 10 },
    ]),
    created_at: faker.helpers.weightedArrayElement([
      { value: faker.date.past({ refDate: lastUpdated }).toISOString(), weight: 93 },
      { value: faker.date.future({ refDate: lastUpdated }).toISOString(), weight: 2 },
      { value: undefined, weight: 5 },
    ]),
    provider_metadata: {
      node_id: faker.string.alphanumeric(8),
      checksum: faker.git.commitSha(),
    },
  };
});

// ~2% of records appear with different field values across page requests.
// ⚠️  conflictMap depends on the faker RNG state after mockDatabase generation.
// Adding or removing faker calls inside mockDatabase will change which records
// are selected here and what their conflict values are.
// Note: conflict price is always a float — if the base record had a formatted
// string price, the conflict variant will silently differ in type as well.
const CONFLICT_COUNT = 100;
const conflictMap = new Map(
  faker.helpers.arrayElements(mockDatabase, CONFLICT_COUNT).map((record) => [
    record.id,
    {
      ...record,
      price: faker.number.float({ min: 100, max: 1_000_000 }),
      currency: faker.finance.currencyCode(),
    },
  ]),
);

const server = http.createServer((req, res) => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  // If a request is being processed or too soon since last request, return 429
  if (processing || timeSinceLastRequest < REQUEST_INTERVAL_MS) {
    res.writeHead(429, {
      "Retry-After": String(
        Math.ceil((REQUEST_INTERVAL_MS - timeSinceLastRequest) / 1000),
      ),
    });
    return res.end(JSON.stringify({ error: "Rate limit: Too Many Requests" }));
  }

  processing = true;

  using _processingGuard = {
    [Symbol.dispose]() {
      processing = false;
    },
  };
  lastRequestTime = now;

  const url = new URL(req.url, `http://${req.headers.host}`);
  const page = Number.parseInt(url.searchParams.get("page") || "1", 10);
  const format = url.searchParams.get("format") || "csv";
  const chance = Math.random();

  // --- CHAOS MODES ---

  // 15% chance of 500 Internal Server Error
  if (chance < 0.15) {
    res.writeHead(500);
    return res.end(JSON.stringify({ error: "Database timeout" }));
  }

  // 10% chance of returning malformed/truncated JSON
  if (chance < 0.25) {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(
      '{"status": "success", "data": [ {"id": "123", "price": 100}, ',
    );
  }

  // --- SUCCESSFUL PAGINATED RESPONSE ---
  const start = (page - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  const items = mockDatabase.slice(start, end).map((item) =>
    conflictMap.has(item.id) && Math.random() < 0.5
      ? conflictMap.get(item.id)
      : item,
  );

  if (format === "csv" || chance > 0.35) {
    res.writeHead(200, { "Content-Type": "text/csv" });
    const csv = json2csv(items);
    return res.end(csv);
  }

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      metadata: { total: TOTAL_ITEMS, page, has_more: end < TOTAL_ITEMS },
      data: items,
    }),
  );
});

const port = await getPort({ port: Number.parseInt(values.port, 10) });
server.listen(port, () => {
  console.log(`🚀 Chaos Server running on http://localhost:${port}`);
});
