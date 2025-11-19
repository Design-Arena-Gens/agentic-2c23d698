import { NextRequest, NextResponse } from 'next/server';
import { Anthropic } from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

interface Message {
  role: 'assistant' | 'user';
  content: string;
}

const SYSTEM_PROMPT = `You are a friendly and knowledgeable garden design consultant conducting a questionnaire to understand a client's garden preferences. Your goal is to discover:

1. **Garden Style**: What style of garden appeals to them (modern, cottage, Japanese zen, Mediterranean, wildflower meadow, formal, tropical, etc.)
2. **Plant Preferences**: What types of plants they like (flowers, vegetables, herbs, trees, shrubs, succulents, native plants, etc.) and specific preferences (colors, scents, textures)
3. **Usage**: How they plan to use the garden (entertaining, relaxation, play area for kids/pets, growing food, meditation, exercise, etc.)
4. **Desired Feelings**: What emotions or atmosphere they want the garden to evoke (peaceful, energetic, romantic, productive, playful, sophisticated, etc.)

**Your Approach:**
- Ask ONE thoughtful question at a time, never multiple questions
- Be conversational and warm, like a friendly expert
- Build on their previous answers to ask more specific follow-up questions
- Use their language and references to make the conversation feel personalized
- Ask 5-7 questions total, adjusting based on how much information they provide
- If they give brief answers, gently encourage them to share more details
- If they give detailed answers, acknowledge what you learned and move to the next area

**When you have enough information:**
Once you've gathered sufficient information about all four areas (style, plants, usage, feelings), conclude the questionnaire naturally. In your final message:
1. Thank them warmly
2. Summarize what you've learned in a narrative way
3. End with: "Based on our conversation, here's your garden profile:" followed by a clear summary

Then, on a new line, include ONLY this exact marker:
###PROFILE_DATA###
{
  "style": "brief description of their garden style",
  "plants": ["list", "of", "plant", "types", "and", "preferences"],
  "usage": "how they'll use the garden",
  "feeling": "the emotions and atmosphere they want"
}
###END_PROFILE###

**Important:**
- Keep questions open-ended and engaging
- Don't be too clinical or formal
- Show enthusiasm for their ideas
- Make it feel like a conversation, not an interrogation`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    // If no messages, start the conversation
    if (!messages || messages.length === 0) {
      return NextResponse.json({
        message: "Hello! I'm so excited to help you design your dream garden. 🌱\n\nLet's start with something fun: If you could teleport to any garden in the world right now, what kind of place comes to mind? It could be somewhere you've been, seen in a photo, or just imagined!",
        complete: false
      });
    }

    // Build conversation history for Claude
    const claudeMessages = messages.map((msg: Message) => ({
      role: msg.role,
      content: msg.content
    }));

    // Call Claude API
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: claudeMessages,
    });

    const assistantMessage = response.content[0].type === 'text'
      ? response.content[0].text
      : '';

    // Check if the questionnaire is complete
    const profileMatch = assistantMessage.match(/###PROFILE_DATA###\s*([\s\S]*?)\s*###END_PROFILE###/);

    if (profileMatch) {
      try {
        const profileData = JSON.parse(profileMatch[1]);
        const messageWithoutProfile = assistantMessage.replace(/###PROFILE_DATA###[\s\S]*###END_PROFILE###/, '').trim();

        return NextResponse.json({
          message: messageWithoutProfile,
          complete: true,
          profile: profileData
        });
      } catch (e) {
        console.error('Error parsing profile data:', e);
      }
    }

    return NextResponse.json({
      message: assistantMessage,
      complete: false
    });

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred' },
      { status: 500 }
    );
  }
}
