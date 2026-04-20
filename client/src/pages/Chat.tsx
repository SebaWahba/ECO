import { useState } from "react";

type Message = {
  text: string;
  sender: "user" | "agent";
};

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { text: "Hi! How can I help you today?", sender: "agent" },
  ]);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;

    const newMessages: Message[] = [
  ...messages,
  { text: input, sender: "user" as const },
];
    setMessages(newMessages);

    // fake agent reply (realistic delay)
    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          text: "Thanks for reaching out. Our team will assist you shortly.",
          sender: "agent",
        },
      ]);
    }, 1000);

    setInput("");
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <div className="p-4 bg-green-600 text-white font-bold">
        Support Chat
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-2">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`max-w-xs p-3 rounded-lg ${
              msg.sender === "user"
                ? "bg-green-500 text-white ml-auto"
                : "bg-white"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      <div className="p-4 flex gap-2 bg-white">
        <input
          className="flex-1 border p-2 rounded"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type message..."
        />
        <button
          onClick={sendMessage}
          className="bg-green-600 text-white px-4 rounded"
        >
          Send
        </button>
      </div>
    </div>
  );
}