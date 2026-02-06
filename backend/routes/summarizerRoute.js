import express from "express";
import fetch from "node-fetch";

const router = express.Router();

// Streaming text summarization endpoint
router.post("/", async (req, res) => {
  try {
    const { text, mode = "concise" } = req.body;

    if (!text || text.trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: "Please provide at least 10 characters of text to summarize"
      });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        error: "Server configuration error: API key not found"
      });
    }

    // Setup streaming headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    // Determine summary instruction based on mode
    const modeInstructions = {
      concise: "Provide a concise summary highlighting the main points.",
      detailed: "Provide a detailed summary covering all important aspects and details.",
      keypoints: "Extract and list the key points in a structured format."
    };

    const systemPrompt = modeInstructions[mode] || modeInstructions.concise;

    // Hit OpenRouter with streaming
    const apiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
        "X-Title": "EduMini Summarizer"
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        stream: true,
        messages: [
          {
            role: "system",
            content: `${systemPrompt} Keep the summary clear and well-structured.`
          },
          {
            role: "user",
            content: `Please summarize the following text:\n\n${text}`
          }
        ],
        max_tokens: 1000,
        temperature: 0.3
      })
    });

    if (!apiRes.ok) {
      const errorText = await apiRes.text();
      console.error("OpenRouter API error:", apiRes.status, errorText);
      res.write(`data: ${JSON.stringify({
        error: "API request failed",
        details: `HTTP ${apiRes.status}`
      })}\n\n`);
      res.end();
      return;
    }

    let hasStarted = false;

    apiRes.body.on("data", (chunk) => {
      const str = chunk.toString();

      // Handle multiple SSE messages in one chunk
      const lines = str.split('\n');

      for (const line of lines) {
        const trimmedLine = line.trim();

        if (!trimmedLine.startsWith("data: ")) continue;

        const dataContent = trimmedLine.replace("data: ", "");

        // Skip empty data
        if (dataContent === "") continue;

        // Check for end of stream
        if (dataContent === "[DONE]") {
          res.write("data: [END]\n\n");
          res.end();
          return;
        }

        try {
          const json = JSON.parse(dataContent);
          const content = json?.choices?.[0]?.delta?.content;

          if (content) {
            if (!hasStarted) {
              hasStarted = true;
            }
            res.write(`data: ${JSON.stringify({ content })}\n\n`);
          }
        } catch (parseError) {
          // Skip invalid JSON chunks
          console.warn("Failed to parse SSE chunk:", dataContent);
        }
      }
    });

    apiRes.body.on("end", () => {
      if (!res.headersSent) {
        res.write("data: [END]\n\n");
        res.end();
      }
    });

    apiRes.body.on("error", (error) => {
      console.error("Stream error:", error);
      if (!res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Stream interrupted" })}\n\n`);
        res.end();
      }
    });

  } catch (err) {
    console.error("Streaming error:", err);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: "Summarization failed",
        details: err.message
      });
    }
  }
});

// Non-streaming text summarization (fallback)
router.post("/sync", async (req, res) => {
  try {
    const { text, mode = "concise" } = req.body;

    if (!text || text.trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: "Please provide at least 10 characters of text to summarize"
      });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        error: "Server configuration error: API key not found"
      });
    }

    const modeInstructions = {
      concise: "Provide a concise summary highlighting the main points.",
      detailed: "Provide a detailed summary covering all important aspects and details.",
      keypoints: "Extract and list the key points in a structured format."
    };

    const systemPrompt = modeInstructions[mode] || modeInstructions.concise;

    const apiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
        "X-Title": "EduMini Summarizer"
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `${systemPrompt} Keep the summary clear and well-structured.`
          },
          {
            role: "user",
            content: `Please summarize the following text:\n\n${text}`
          }
        ],
        max_tokens: 1000,
        temperature: 0.3
      })
    });

    if (!apiRes.ok) {
      const errorText = await apiRes.text();
      console.error("OpenRouter API error:", apiRes.status, errorText);
      return res.status(apiRes.status).json({
        success: false,
        error: "API request failed",
        details: errorText
      });
    }

    const data = await apiRes.json();
    const summary = data.choices?.[0]?.message?.content;

    if (!summary) {
      return res.status(500).json({
        success: false,
        error: "No summary generated"
      });
    }

    res.json({
      success: true,
      summary: summary.trim(),
      mode
    });

  } catch (err) {
    console.error("Summarization error:", err);
    res.status(500).json({
      success: false,
      error: "Summarization failed",
      details: err.message
    });
  }
});

export default router;
