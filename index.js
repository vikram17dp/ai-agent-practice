import OpenAI from "openai";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Simple memory for chat
let conversation = [
  { role: "system", content: "You are a helpful AI assistant named VikramBot." }
];

// Chat function using OpenAI
async function chatWithAgent(userMessage) {
  try {
    conversation.push({ role: "user", content: userMessage });

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini", // or "gpt-3.5-turbo"
      messages: conversation,
    });

    const reply = response.choices[0].message.content;
    conversation.push({ role: "assistant", content: reply });
    console.log("🤖 Agent:", reply);
  } catch (error) {
    if (error.status === 429) {
      console.error("⚠️ Quota exceeded: Please check your OpenAI billing.");
    } else {
      console.error("❌ Error:", error.message);
    }
  }
}

// Weather tool (with proper headers)
async function getWeather(city) {
  try {
    const res = await axios.get(`https://wttr.in/${city}?format=3`, {
      headers: {
        "User-Agent": "curl", // This forces plain text output
      },
    });
    return res.data;
  } catch (err) {
    return "Unable to fetch weather. Please try again later.";
  }
}

// Agent decides whether to use a tool or chat
async function chatWithTools(userMessage) {
  if (userMessage.toLowerCase().includes("weather")) {
    const city = userMessage.split("in")[1]?.trim() || "Bangalore";
    const weather = await getWeather(city);
    console.log(`🤖 WeatherAgent: ${weather}`);
    return;
  }
  await chatWithAgent(userMessage);
}

// Example conversations
await chatWithTools("What's the weather in Bengaluru?");
await chatWithTools("Give me a motivational quote.");
