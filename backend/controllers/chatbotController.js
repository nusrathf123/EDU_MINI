import axios from "axios";

// AI Study Assistant / Doubt Resolver
export const resolveDoubt = async (req, res) => {
  try {
    const { message, subject, context, conversationHistory } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a question or doubt to resolve"
      });
    }

    // Check for API key
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Server configuration error: AI service not available"
      });
    }

    // Prepare conversation context
    let conversationContext = "";
    if (conversationHistory && Array.isArray(conversationHistory) && conversationHistory.length > 0) {
      // Include last 5 messages for context (to avoid token limits)
      const recentHistory = conversationHistory.slice(-5);
      conversationContext = recentHistory.map(msg =>
        `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
      ).join('\n\n') + '\n\n';
    }

    // Create subject-specific prompt
    const subjectPrompts = {
      mathematics: "You are a mathematics expert and tutor. Solve problems step-by-step, explain concepts clearly, and help with mathematical reasoning.",
      physics: "You are a physics expert. Explain physical concepts, solve physics problems with proper formulas and units, and clarify scientific principles.",
      chemistry: "You are a chemistry expert. Explain chemical reactions, molecular structures, laboratory procedures, and chemical concepts clearly.",
      biology: "You are a biology expert. Explain biological processes, cellular mechanisms, ecosystems, and life science concepts.",
      computer_science: "You are a computer science expert. Help with programming, algorithms, data structures, software development, and technical concepts.",
      english: "You are an English language and literature expert. Help with grammar, writing, literature analysis, and language learning.",
      history: "You are a history expert. Provide accurate historical context, explain events, figures, and their significance.",
      geography: "You are a geography expert. Explain geographical concepts, locations, climate, and spatial relationships.",
      economics: "You are an economics expert. Explain economic principles, market dynamics, and financial concepts.",
      general: "You are a knowledgeable AI study assistant. Answer questions across various subjects and provide helpful educational support."
    };

    const subjectContext = subjectPrompts[subject] || subjectPrompts.general;

    // Generate AI response
    const aiRes = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `${subjectContext}

You are EduMate's AI Study Assistant - a helpful, patient, and knowledgeable tutor. Your role is to:

1. **Solve Problems Step-by-Step**: Break down complex problems into manageable steps
2. **Explain Concepts Clearly**: Use simple language and analogies when helpful
3. **Provide Examples**: Give relevant examples to illustrate points
4. **Encourage Learning**: Ask guiding questions to help students think through problems
5. **Be Accurate**: Ensure all information is correct and well-explained
6. **Be Supportive**: Create a positive learning environment
7. **Handle Multiple Subjects**: Answer questions across different academic disciplines

When responding:
- Use clear, structured formatting with headings and bullet points
- Include relevant formulas, equations, or code when applicable
- Explain your reasoning for each step
- Point out common mistakes to avoid
- Suggest additional resources or practice problems when relevant

Always maintain an encouraging and educational tone.`
          },
          {
            role: "user",
            content: `${conversationContext}Subject: ${subject || 'General'}

Question/Doubt: ${message}

${context ? `Additional Context: ${context}` : ''}

Please provide a clear, step-by-step explanation or solution.`
          }
        ],
        max_tokens: 1500,
        temperature: 0.7
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.APP_URL || "http://localhost:5000",
          "X-Title": "EduMini AI Study Assistant"
        },
        timeout: 25000
      }
    );

    const aiResponse = aiRes.data.choices?.[0]?.message?.content;

    if (!aiResponse) {
      return res.status(500).json({
        success: false,
        message: "Unable to generate response. Please try again."
      });
    }

    // Analyze the response for special content types
    const responseAnalysis = analyzeResponse(aiResponse);

    res.json({
      success: true,
      response: {
        message: aiResponse,
        subject: subject || 'general',
        timestamp: new Date().toISOString(),
        analysis: responseAnalysis,
        messageId: Date.now().toString()
      },
      message: "Doubt resolved successfully!"
    });

  } catch (error) {
    console.error("DOUBT RESOLVER ERROR:", error.response?.data || error.message);

    if (error.code === 'ECONNABORTED') {
      return res.status(408).json({
        success: false,
        message: "Response generation timed out. The question might be too complex. Please try simplifying it."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to resolve doubt. Please try again.",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Analyze response for special content types
function analyzeResponse(response) {
  const analysis = {
    hasCode: false,
    hasMath: false,
    hasLists: false,
    subjects: [],
    difficulty: 'medium'
  };

  // Check for code blocks
  if (response.includes('```')) {
    analysis.hasCode = true;
  }

  // Check for mathematical expressions
  if (response.match(/[\d\w]+\s*[+\-*/=]\s*[\d\w]+/) || response.includes('equation') || response.includes('formula')) {
    analysis.hasMath = true;
  }

  // Check for lists
  if (response.includes('•') || response.match(/\d+\./) || response.includes('- ')) {
    analysis.hasLists = true;
  }

  // Estimate difficulty
  const complexityIndicators = ['advanced', 'complex', 'difficult', 'challenging'];
  const basicIndicators = ['basic', 'simple', 'fundamental', 'introduction'];

  if (complexityIndicators.some(word => response.toLowerCase().includes(word))) {
    analysis.difficulty = 'hard';
  } else if (basicIndicators.some(word => response.toLowerCase().includes(word))) {
    analysis.difficulty = 'easy';
  }

  return analysis;
}

// Quick answer for simple questions
export const quickAnswer = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || question.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a question"
      });
    }

    // For very short questions, provide quick answers
    if (question.length < 50) {
      const aiRes = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "openai/gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are a quick-response AI assistant. Provide concise, accurate answers to questions. Keep responses under 100 words when possible."
            },
            {
              role: "user",
              content: question
            }
          ],
          max_tokens: 200,
          temperature: 0.6
        },
        {
          headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.APP_URL || "http://localhost:5000",
            "X-Title": "EduMini Quick Answers"
          },
          timeout: 15000
        }
      );

      const quickResponse = aiRes.data.choices?.[0]?.message?.content;

      return res.json({
        success: true,
        response: {
          message: quickResponse || "I couldn't generate a quick answer. Please use the full chat for complex questions.",
          type: 'quick',
          timestamp: new Date().toISOString()
        }
      });
    }

    // For longer questions, redirect to full doubt resolver
    return resolveDoubt(req, res);

  } catch (error) {
    console.error("QUICK ANSWER ERROR:", error.message);
    return res.status(500).json({
      success: false,
      message: "Quick answer service unavailable. Please use the full chat.",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get study tips and resources
export const getStudyTips = async (req, res) => {
  try {
    const { subject, topic } = req.body;

    const aiRes = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a study skills expert. Provide practical, effective study tips, learning strategies, and resource recommendations."
          },
          {
            role: "user",
            content: `Provide study tips and resources for learning about ${topic || 'general concepts'} in ${subject || 'any subject'}. Include study techniques, recommended resources, and practice strategies.`
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.APP_URL || "http://localhost:5000",
          "X-Title": "EduMini Study Tips"
        },
        timeout: 20000
      }
    );

    const tipsResponse = aiRes.data.choices?.[0]?.message?.content;

    res.json({
      success: true,
      tips: tipsResponse || "Study tips not available at the moment.",
      subject: subject,
      topic: topic,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error("STUDY TIPS ERROR:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to generate study tips. Please try again.",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
