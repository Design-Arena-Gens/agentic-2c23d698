'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  role: 'assistant' | 'user';
  content: string;
  isTyping?: boolean;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const startConversation = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [] }),
        });

        const data = await response.json();
        setMessages([{ role: 'assistant', content: data.message }]);
      } catch (error) {
        console.error('Error:', error);
        setMessages([{
          role: 'assistant',
          content: "Hello! I'm here to help you design your perfect garden. Let's start with a simple question: How do you envision using your garden space?"
        }]);
      } finally {
        setIsLoading(false);
      }
    };

    startConversation();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');

    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: userMessage }]
        }),
      });

      const data = await response.json();

      if (data.complete) {
        setIsComplete(true);
        setProfile(data.profile);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.message
        }]);
      } else {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.message
        }]);
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I apologize, but I'm having trouble connecting. Could you please try again?"
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestart = () => {
    setMessages([]);
    setIsComplete(false);
    setProfile(null);
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-800 mb-2">🌿 Garden Design Questionnaire</h1>
          <p className="text-green-600">Let AI help you discover your perfect garden</p>
        </header>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-4 min-h-[500px] max-h-[600px] overflow-y-auto">
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-6 py-4 ${
                    message.role === 'user'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl px-6 py-4">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {!isComplete ? (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your answer here..."
              disabled={isLoading}
              className="flex-1 rounded-full px-6 py-4 border-2 border-green-200 focus:border-green-500 focus:outline-none disabled:bg-gray-100 text-gray-800"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-green-600 text-white px-8 py-4 rounded-full font-semibold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Send
            </button>
          </form>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={handleRestart}
              className="bg-green-600 text-white px-8 py-4 rounded-full font-semibold hover:bg-green-700 transition-colors"
            >
              Start New Questionnaire
            </button>
          </div>
        )}

        {profile && (
          <div className="mt-8 bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-green-800 mb-4">Your Garden Profile</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profile.style && (
                <div className="border-l-4 border-green-500 pl-4">
                  <h3 className="font-semibold text-green-700 mb-1">Garden Style</h3>
                  <p className="text-gray-700">{profile.style}</p>
                </div>
              )}
              {profile.plants && profile.plants.length > 0 && (
                <div className="border-l-4 border-green-500 pl-4">
                  <h3 className="font-semibold text-green-700 mb-1">Preferred Plants</h3>
                  <p className="text-gray-700">{profile.plants.join(', ')}</p>
                </div>
              )}
              {profile.usage && (
                <div className="border-l-4 border-green-500 pl-4">
                  <h3 className="font-semibold text-green-700 mb-1">Primary Usage</h3>
                  <p className="text-gray-700">{profile.usage}</p>
                </div>
              )}
              {profile.feeling && (
                <div className="border-l-4 border-green-500 pl-4">
                  <h3 className="font-semibold text-green-700 mb-1">Desired Feeling</h3>
                  <p className="text-gray-700">{profile.feeling}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
