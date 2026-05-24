import 'dotenv/config';
import { extractAllData } from './extractor.js';

const testExtraction = async () =>  {
  try {
    const records = await extractAllData();
    console.log('Extraction test complete. Total number of records', records.length);
    console.log('data:', JSON.stringify(records[0], null, 2));
  } catch (error) {
    console.log('Extraction test failed', error);
    process.exit(1);
  }
}

testExtraction();