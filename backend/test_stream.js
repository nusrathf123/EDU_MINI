import 'dotenv/config';

(async () => {
  try {
    console.log('🚀 Testing EduMini Summarizer...\n');

    // Check if API key is configured
    if (!process.env.OPENROUTER_API_KEY) {
      console.error('❌ Error: OPENROUTER_API_KEY not found in .env file');
      console.log('📝 Please add your OpenRouter API key to backend/.env');
      console.log('🔗 Get your key from: https://openrouter.ai/keys');
      process.exit(1);
    }

    const url = 'http://localhost:5000/api/summarize';
    const testText = `This is a test of the EduMini AI summarizer. The system is designed to provide intelligent document summarization with both streaming and standard modes. It supports PDF file uploads and direct text input, offering multiple summary styles including concise, detailed, and key points formats. The backend uses OpenRouter API for AI processing and provides real-time streaming responses.`;

    const payload = {
      text: testText,
      mode: "concise"
    };

    console.log('📤 Sending request to:', url);
    console.log('📄 Test text length:', testText.length, 'characters');
    console.log('🎯 Summary mode:', payload.mode);
    console.log('⏳ Connecting to server...\n');

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('❌ HTTP Error:', res.status, res.statusText);
      console.error('📄 Error details:', errorText);

      if (res.status === 500) {
        console.log('\n💡 This might be an API key issue. Check your OpenRouter API key.');
      } else if (res.status === 404) {
        console.log('\n💡 Make sure the backend server is running: npm start');
      }

      process.exit(1);
    }

    console.log('✅ Connected! Streaming summary below:\n');
    console.log('─'.repeat(50));

    let summaryReceived = false;

    // Handle streaming response
    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6); // Remove 'data: '

          if (data === '[END]') {
            console.log('\n─'.repeat(50));
            console.log('✅ Stream ended successfully!');
            summaryReceived = true;
            break;
          }

          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              process.stdout.write(parsed.content);
              summaryReceived = true;
            } else if (parsed.error) {
              console.error('\n❌ API Error:', parsed.error);
              process.exit(1);
            }
          } catch (parseError) {
            // Skip invalid JSON chunks
          }
        }
      }
    }

    if (!summaryReceived) {
      console.log('\n⚠️  No summary content received. Check your API key and internet connection.');
    } else {
      console.log('\n🎉 Test completed successfully!');
      console.log('💡 Your summarizer is working correctly.');
    }

  } catch (err) {
    console.error('\n❌ Test script error:', err.message);

    if (err.message.includes('ECONNREFUSED')) {
      console.log('\n💡 Make sure the backend server is running first:');
      console.log('   cd backend && npm start');
    } else if (err.message.includes('fetch')) {
      console.log('\n💡 Check your internet connection and API key.');
    }

    process.exit(1);
  }
})();
