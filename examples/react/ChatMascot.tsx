// Kagzi follows an AI SDK chat: fromStatus turns each useChat status into a mascot event.
// Needs the packages `ai` and `@ai-sdk/react` and a chat route in your app; see README.md next to this file.
import { useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { AgentMascot, fromStatus } from 'agent-mascot';

export function ChatMascot() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const updateRef = useRef<((status: string) => void) | null>(null);
  const { messages, sendMessage, status } = useChat();
  const [text, setText] = useState('');

  useEffect(() => {
    if (!canvasRef.current) return;
    const mascot = new AgentMascot({
      canvas: canvasRef.current,
      src: '/kagzi/kagzi.lottie',
      oops: '/kagzi/oops.png',
    });
    updateRef.current = fromStatus(mascot);
    return () => {
      mascot.destroy();
      updateRef.current = null;
    };
  }, []);

  useEffect(() => {
    updateRef.current?.(status);
  }, [status]);

  return (
    <div>
      <div style={{ position: 'relative', width: 200, height: 200 }}>
        <canvas ref={canvasRef} width={512} height={512} style={{ width: 200, height: 200 }} />
      </div>
      {messages.map((message) => (
        <p key={message.id}>
          <b>{message.role}:</b>{' '}
          {message.parts.map((part, i) => (part.type === 'text' ? <span key={i}>{part.text}</span> : null))}
        </p>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          sendMessage({ text });
          setText('');
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask something" />
        <button type="submit">Send</button>
      </form>
      <p style={{ fontSize: 12 }}>Mascot: Kagzi by Personifold (https://personifold.com/free-mascot)</p>
    </div>
  );
}
