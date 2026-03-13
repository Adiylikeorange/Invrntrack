import { useState, useRef, useEffect } from 'react';
import API from '../api/axios';
import {
    HiOutlineX, HiOutlinePaperAirplane, HiOutlineSparkles,
} from 'react-icons/hi';

const quickActions = [
    'What items are low on stock?',
    'Suggest restock quantities',
    'Show category breakdown',
    'Any urgent issues?',
];

export default function AiChat() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'ai', content: 'Hi! I\'m **InvenTrack AI** 🤖\n\nI can help you manage your inventory. Ask me anything about stock levels, get restock recommendations, or request analytics!\n\nTry one of the suggestions below 👇' },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, loading]);

    useEffect(() => {
        if (open && inputRef.current) {
            inputRef.current.focus();
        }
    }, [open]);

    const sendMessage = async (text) => {
        const userMsg = text || input.trim();
        if (!userMsg || loading) return;

        setInput('');
        setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
        setLoading(true);

        try {
            // Build history (exclude the initial greeting)
            const history = messages
                .slice(1)
                .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }));

            const { data } = await API.post('/ai/chat', { message: userMsg, history });
            setMessages((prev) => [...prev, { role: 'ai', content: data.response }]);
        } catch (err) {
            const errMsg = err.response?.data?.message || 'Failed to get AI response. Make sure GEMINI_API_KEY is set.';
            setMessages((prev) => [...prev, { role: 'ai', content: `⚠️ ${errMsg}` }]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        sendMessage();
    };

    // Simple markdown: bold, inline code, line breaks
    const renderMarkdown = (text) => {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/`(.*?)`/g, '<code style="background:#f1f5f9;padding:1px 5px;border-radius:4px;font-size:0.85em">$1</code>')
            .replace(/\n/g, '<br/>');
    };

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setOpen(!open)}
                style={{
                    position: 'fixed',
                    bottom: '24px',
                    right: '24px',
                    zIndex: 1000,
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    border: 'none',
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 32px rgba(99, 102, 241, 0.4)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    transform: open ? 'scale(0.9) rotate(90deg)' : 'scale(1)',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = open ? 'scale(0.95) rotate(90deg)' : 'scale(1.1)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = open ? 'scale(0.9) rotate(90deg)' : 'scale(1)'; }}
            >
                {open ? <HiOutlineX style={{ fontSize: '24px' }} /> : <HiOutlineSparkles style={{ fontSize: '24px' }} />}
            </button>

            {/* Chat Panel */}
            {open && (
                <div
                    style={{
                        position: 'fixed',
                        bottom: '92px',
                        right: '24px',
                        zIndex: 999,
                        width: '400px',
                        maxWidth: 'calc(100vw - 48px)',
                        height: '560px',
                        maxHeight: 'calc(100vh - 120px)',
                        borderRadius: '20px',
                        background: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                        border: '1px solid rgba(99, 102, 241, 0.15)',
                        boxShadow: '0 24px 80px rgba(0, 0, 0, 0.12), 0 8px 32px rgba(99, 102, 241, 0.1)',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        animation: 'aiChatSlideUp 0.3s ease',
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            padding: '16px 20px',
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                        }}
                    >
                        <div
                            style={{
                                width: '36px',
                                height: '36px',
                                background: 'rgba(255,255,255,0.2)',
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <HiOutlineSparkles style={{ color: 'white', fontSize: '18px' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <p style={{ color: 'white', fontWeight: 600, fontSize: '14px', margin: 0 }}>InvenTrack AI</p>
                            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px', margin: 0 }}>Powered by Gemini</p>
                        </div>
                        <button
                            onClick={() => setOpen(false)}
                            style={{
                                background: 'rgba(255,255,255,0.15)',
                                border: 'none',
                                borderRadius: '8px',
                                color: 'white',
                                cursor: 'pointer',
                                padding: '6px',
                                display: 'flex',
                            }}
                        >
                            <HiOutlineX style={{ fontSize: '16px' }} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div
                        style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px',
                        }}
                    >
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                style={{
                                    display: 'flex',
                                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                }}
                            >
                                <div
                                    style={{
                                        maxWidth: '85%',
                                        padding: '10px 14px',
                                        borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                                        background: msg.role === 'user'
                                            ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                                            : '#f1f5f9',
                                        color: msg.role === 'user' ? 'white' : '#1e293b',
                                        fontSize: '13px',
                                        lineHeight: '1.5',
                                        wordBreak: 'break-word',
                                    }}
                                    dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                                />
                            </div>
                        ))}

                        {/* Typing indicator */}
                        {loading && (
                            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                                <div
                                    style={{
                                        padding: '12px 18px',
                                        borderRadius: '16px 16px 16px 4px',
                                        background: '#f1f5f9',
                                        display: 'flex',
                                        gap: '4px',
                                        alignItems: 'center',
                                    }}
                                >
                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8', animation: 'aiBounce 1.4s infinite', animationDelay: '0s' }} />
                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8', animation: 'aiBounce 1.4s infinite', animationDelay: '0.2s' }} />
                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8', animation: 'aiBounce 1.4s infinite', animationDelay: '0.4s' }} />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Actions */}
                    {messages.length <= 1 && !loading && (
                        <div
                            style={{
                                padding: '0 16px 8px',
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '6px',
                            }}
                        >
                            {quickActions.map((q) => (
                                <button
                                    key={q}
                                    onClick={() => sendMessage(q)}
                                    style={{
                                        padding: '6px 12px',
                                        borderRadius: '20px',
                                        border: '1px solid #e2e8f0',
                                        background: 'white',
                                        fontSize: '11px',
                                        color: '#6366f1',
                                        cursor: 'pointer',
                                        fontWeight: 500,
                                        transition: 'all 0.2s',
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.background = '#eef2ff'; e.currentTarget.style.borderColor = '#c7d2fe'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <form
                        onSubmit={handleSubmit}
                        style={{
                            padding: '12px 16px',
                            borderTop: '1px solid #e2e8f0',
                            display: 'flex',
                            gap: '8px',
                            alignItems: 'center',
                        }}
                    >
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about your inventory..."
                            disabled={loading}
                            style={{
                                flex: 1,
                                padding: '10px 14px',
                                borderRadius: '12px',
                                border: '1px solid #e2e8f0',
                                outline: 'none',
                                fontSize: '13px',
                                background: '#f8fafc',
                                transition: 'border-color 0.2s',
                            }}
                            onFocus={(e) => { e.currentTarget.style.borderColor = '#6366f1'; }}
                            onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; }}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                border: 'none',
                                background: loading || !input.trim() ? '#e2e8f0' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                color: 'white',
                                cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s',
                                flexShrink: 0,
                            }}
                        >
                            <HiOutlinePaperAirplane style={{ fontSize: '16px', transform: 'rotate(90deg)' }} />
                        </button>
                    </form>
                </div>
            )}

            {/* Animations */}
            <style>{`
        @keyframes aiChatSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes aiBounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
        </>
    );
}
