import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getChatMessages, sendChatMessage, getUserById } from '../services/mockApi';
import { ChatMessage, User } from '../types';
import Button from '../components/Button';
import { ChevronLeftIcon, SendIcon } from '../components/icons';

const ChatPage: React.FC = () => {
    const { clientId } = useParams<{ clientId: string }>();
    const { user: advocateUser } = useAuth();
    const [client, setClient] = useState<User | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (clientId && advocateUser) {
            setLoading(true);
            Promise.all([
                getUserById(clientId),
                getChatMessages(advocateUser.id, clientId)
            ]).then(([clientData, messagesData]) => {
                setClient(clientData || null);
                setMessages(messagesData);
                setLoading(false);
            });
        }
    }, [clientId, advocateUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !advocateUser || !clientId) return;

        const sentMessage = await sendChatMessage(advocateUser.id, clientId, newMessage);
        setMessages(prev => [...prev, sentMessage]);
        setNewMessage('');
    };

    if (loading) {
        return <div className="text-center p-8 font-semibold">Loading chat...</div>;
    }

    if (!client) {
        return <div className="text-center p-8 font-semibold">Client not found.</div>;
    }

    return (
        <div className="h-[calc(100vh-10rem)] flex flex-col bg-white shadow-lg rounded-lg">
            {/* Header */}
            <div className="flex items-center p-4 border-b bg-slate-50 rounded-t-lg">
                <Link to="/advocate/dashboard" className="p-2 rounded-full hover:bg-slate-200 mr-2">
                    <ChevronLeftIcon className="h-6 w-6" />
                </Link>
                <img src={client.avatarUrl} alt={client.name} className="h-10 w-10 rounded-full mr-3" />
                <div>
                    <h2 className="text-lg font-bold text-slate-800">{client.name}</h2>
                    <p className="text-sm text-slate-500">Online</p>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-6 overflow-y-auto bg-slate-100">
                <div className="space-y-4">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex items-end gap-2 ${msg.senderId === advocateUser?.id ? 'justify-end' : 'justify-start'}`}
                        >
                            {msg.senderId !== advocateUser?.id && (
                                <img src={client.avatarUrl} alt={client.name} className="h-8 w-8 rounded-full self-start" />
                            )}
                            <div
                                className={`max-w-md px-4 py-2 rounded-xl ${
                                    msg.senderId === advocateUser?.id
                                        ? 'bg-teal-600 text-white rounded-br-none'
                                        : 'bg-white text-slate-800 rounded-bl-none'
                                }`}
                            >
                                <p>{msg.text}</p>
                            </div>
                        </div>
                    ))}
                     <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Form */}
            <div className="p-4 border-t bg-white rounded-b-lg">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="w-full p-3 border border-slate-300 rounded-full focus:ring-teal-500 focus:border-teal-500 transition"
                        autoComplete="off"
                    />
                    <Button type="submit" className="rounded-full !p-3" disabled={!newMessage.trim()}>
                       <SendIcon className="h-6 w-6" />
                    </Button>
                </form>
            </div>
        </div>
    );
};

export default ChatPage;
