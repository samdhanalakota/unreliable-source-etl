import "dotenv/config";

import { extractAllData } from "../extractor/extractor.js";
import { transformData } from "./transformer.js";

async function main() {
  try {
    console.log("Fetching records...");

    const rawRecords = await extractAllData();
    console.log("Transforming records...");
    const cleanRecords = transformData(rawRecords);
    console.log(`Transform completed: Raw records: ${rawRecords.length}; Clean records: ${cleanRecords.length}`);

    console.log(`Sample record: ${cleanRecords[0]}`);
  } catch (error) {
    console.error("\nTransform test failed");
    console.error(error);
    process.exit(1);
  }
}

main();
