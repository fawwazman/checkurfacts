import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

async function test(modelName, useSearch) {
  console.log(`Testing model: ${modelName} (Search: ${useSearch})`);
  try {
    const config = {
      responseMimeType: 'application/json'
    };
    if (useSearch) {
      config.tools = [{ googleSearch: {} }];
    }
    
    const response = await ai.models.generateContent({
      model: modelName,
      contents: 'Tulis satu fakta singkat tentang air dalam format JSON: {"fakta": "..."}',
      config
    });
    console.log(`  Success! Response:`, response.text);
  } catch (error) {
    console.error(`  Failed:`, error.message);
  }
}

async function run() {
  await test('gemini-2.0-flash', false);
  await test('gemini-2.0-flash', true);
  await test('gemini-1.5-flash', false);
  await test('gemini-1.5-flash', true);
}

run();
