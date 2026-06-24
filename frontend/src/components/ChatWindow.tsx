import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import axios from 'axios';
import { Send, MessageSquare, AlertCircle, Calendar } from 'lucide-react';

interface ChatWindowProps {
  projectId: string;
  projectName: string;
  currentUserId: string;
  currentUserName: string;
  accessToken: string;
}

interface Message {
  id: string;
  content: string;
  createdAt: string;
  senderId: string;
  sender: {
    name: string;
    role: string;
  };
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  projectId,
  projectName,
  currentUserId,
  currentUserName,
  accessToken,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // 1. Fetch message history
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setError(null);
        const res = await axios.get(`http://localhost:5000/api/projects/${projectId}/messages`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setMessages(res.data);
      } catch (err: any) {
        setError('Failed to load message history.');
      }
    };

    fetchHistory();
  }, [projectId, accessToken]);

  // 2. Setup WebSockets
  useEffect(() => {
    // Connect to backend Socket.io
    const socket = io('http://localhost:5000');
    socketRef.current = socket;

    // Join room
    socket.emit('join_project_room', { projectId });

    // Listen for new messages
    socket.on('receive_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.disconnect();
    };
  }, [projectId]);

  // 3. Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socketRef.current) return;

    // Emit event
    socketRef.current.emit('send_message', {
      projectId,
      senderId: currentUserId,
      content: input,
    });

    setInput('');
  };

  return (
    <div className="flex flex-col bg-slate-950 border border-slate-800 rounded-2xl h-[500px] overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-violet-600/10 text-violet-400 flex items-center justify-center">
            <MessageSquare size={20} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white leading-tight">Project Workroom</h4>
            <p className="text-xs text-slate-450 truncate max-w-xs">{projectName}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">WebSocket Active</span>
        </div>
      </div>

      {/* Messages Log */}
      <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-slate-950/40 relative">
        {error && (
          <div className="flex items-center space-x-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl text-xs">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {messages.length === 0 && !error ? (
          <div className="h-full flex flex-col justify-center items-center text-slate-500 space-y-2 py-10">
            <MessageSquare size={36} className="text-slate-600" />
            <p className="text-xs text-slate-400">No messages sent yet. Send a message to start collaborating!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                {/* Meta details */}
                <div className="flex items-center space-x-1.5 mb-1 px-1">
                  <span className="text-[10px] text-slate-400 font-bold">
                    {isMe ? 'You' : msg.sender?.name}
                  </span>
                  <span className="text-[9px] bg-slate-800 text-slate-400 border border-slate-700 font-mono px-1 py-0.5 rounded uppercase font-semibold">
                    {msg.sender?.role}
                  </span>
                  <span className="text-[9px] text-slate-500">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    isMe
                      ? 'bg-gradient-to-tr from-violet-600 to-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/5'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="bg-slate-900 border-t border-slate-800 p-4 flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message here..."
          className="flex-grow bg-slate-950 border border-slate-800 focus:border-violet-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition"
        />
        <button
          type="submit"
          className="px-5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl flex items-center justify-center transition cursor-pointer"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
