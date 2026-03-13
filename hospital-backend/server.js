// check-models.js (SwasthyaSathi Debug Script)
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function checkSwasthyaSathiModels() {
  try {
    console.log("🔍 Checking available models for SwasthyaSathi API Key...");
    
    // Most common Gemini model variants
    const candidates = [
        "gemini-1.5-flash",
        "gemini-1.5-pro",
        "gemini-1.0-pro",
        "gemini-pro"
    ];

    for (const modelName of candidates) {
        try {
            const m = genAI.getGenerativeModel({ model: modelName });
            // Simple test prompt to verify connectivity
            const result = await m.generateContent("Hello, verify system.");
            const response = await result.response;
            const text = response.text();
            
            if (text) {
                console.log(`✅ SUCCESS: '${modelName}' is working perfectly!`);
                console.log(`📝 Update your server.js to use: "${modelName}"`);
                return; // Exit once a working model is found
            }
        } catch (e) {
            console.log(`❌ Failed: '${modelName}'`);
        }
    }
    
    console.log("\n⚠️ ERROR: No common models worked.");
    console.log("1. Check if your GEMINI_API_KEY in .env is correct.");
    console.log("2. Verify that 'Generative Language API' is enabled in Google Cloud Console.");
    console.log("3. Ensure your region supports the Gemini API.");

  } catch (error) {
    console.error("Critical Script Error:", error.message);
  }
}

checkSwasthyaSathiModels();