
  
  // const OPENAI_API_KEY = "sk-..."; // your key
  import React, { useState, useRef, useEffect } from "react";
import { FaPaperclip, FaMicrophone, FaImage } from "react-icons/fa";
import Sidebar from "../../components/Sidebar/Sidebar";
import Navbar from "../../components/Navbar/Navbar";

export default function AIPage() {
  const [messages, setMessages] = useState([]); // Chat messages
  const [input, setInput] = useState(""); // Input text
  const [loading, setLoading] = useState(false); // AI loading state
  const [file, setFile] = useState(null); // File attachment
  const messagesEndRef = useRef(null);
  
  // Use environment variable for API key (never commit secrets!)
  const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

  // Scroll to latest message
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  // Handle file attach
  const handleFileChange = (e) => { if (e.target.files.length > 0) setFile(e.target.files[0]); };

  // Send message and call AI
  const sendMessage = async () => {
    if (!input.trim() && !file) return;

    const userMsg = { sender: "user", text: input, file };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setFile(null);
    setLoading(true);

    const sendToAI = async (fileContent = null) => {
      let contentToSend = input;
      if (fileContent) contentToSend += `\n[Attached File Content]:\n${fileContent}`;

      const body = { model: "gpt-4o-mini", input: [{ role: "user", content: contentToSend }] };

      try {
        const res = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${OPENAI_API_KEY}` },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        const aiText = data.output?.map((item) => item.content?.map((c) => c.text).join("")).join("\n") || "No response from API";
        setMessages((prev) => [...prev, { sender: "bot", text: aiText }]);
      } catch (err) {
        setMessages((prev) => [...prev, { sender: "bot", text: "Error: " + err.message }]);
      } finally {
        setLoading(false);
      }
    };

    if (file) {
      const reader = new FileReader();
      reader.onload = async () => { await sendToAI(reader.result); };
      reader.readAsText(file);
    } else {
      await sendToAI();
    }
  };

  // Styles following your screenshot/theme
  const styles = {
    outer: { display: "flex", height: "100vh", width: "100vw", fontFamily: '"Inter", system-ui', background: "#F9F9F9" },
    rightArea: { flex: 1, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" },
    contentWrap: { padding: "20px", maxWidth: "1100px", width: "100%", margin: "0 auto", flex: 1, display: "flex", flexDirection: "column" },
    chatBox: { flex: 1, background: "#fff", borderRadius: "16px", display: "flex", flexDirection: "column", boxShadow: "0 4px 12px rgba(255, 255, 255, 0.08)", minHeight: "500px", width: "100%"},
    messagesArea: { background: "#fff", flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", padding: "20px" },
    bubbleWrapper: (sender) => ({ display: "flex", justifyContent: sender === "user" ? "flex-end" : "flex-start" }),
    userBubble: { background: "#2F80ED", color: "white", padding: "12px 16px", borderRadius: "16px", maxWidth: "70%", fontSize: "16px", wordBreak: "break-word" },
    botBubble: { background: "#F0F0F0", color: "black", padding: "12px 16px", borderRadius: "16px", maxWidth: "70%", fontSize: "16px", wordBreak: "break-word" },
    inputArea: { background: "white", display: "flex", gap: "10px", marginTop: "12px", alignItems: "center" },
    inputBox: {background: "#fff", color:"#000",flex: 1, padding: "14px", borderRadius: "10px", border: "1px solid #D1D1D6", outline: "none", fontSize: "16px" },
    sendBtn: { background: "#2F80ED", color: "white", padding: "0 20px", borderRadius: "10px", border: "none", fontSize: "16px", cursor: "pointer", fontWeight: 600, height: "44px" },
    attachBtn: { background: "#E0E7FF", color: "black", padding: "0 14px", borderRadius: "10px", border: "none", fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" },
  };

  return (
    <div style={styles.outer}>
      <Sidebar />
      <div style={styles.rightArea}>
        <Navbar />
        <main style={styles.contentWrap}>
          {/* Chat box */}
          <div style={styles.chatBox}>
            <div style={styles.messagesArea}>
              {messages.length === 0 && !loading && (
                <div style={{ textAlign: "center", color: "#555", marginTop: "100px", fontSize: "35px" }}>
                  Hello! How can I help you today?
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} style={styles.bubbleWrapper(msg.sender)}>
                  <div style={msg.sender === "user" ? styles.userBubble : styles.botBubble}>{msg.text}</div>
                </div>
              ))}

              {loading && (
                <div style={styles.bubbleWrapper("bot")}>
                  <div style={styles.botBubble}>...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div style={styles.inputArea}>
              <label htmlFor="fileInput" style={styles.attachBtn}><FaPaperclip /></label>
              <input
                type="text"
                placeholder="Type your message here..."
                style={styles.inputBox}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <input type="file" onChange={handleFileChange} style={{ display: "none" }} id="fileInput" />
              <button style={styles.sendBtn} onClick={sendMessage}>Send</button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
