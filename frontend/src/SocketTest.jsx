import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:3000"); // point to your Express server

export default function SocketTest() {
    const [isConnected, setIsConnected] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");

    useEffect(() => {
        socket.on("connect", () => {
            setIsConnected(true);
            console.log("Connected to server:", socket.id);
        });

        socket.on("disconnect", () => {
            setIsConnected(false);
            console.log("Disconnected from server");
        });

        socket.on("chat_message", (msg) => {
            setMessages((prev) => [...prev, msg]);
        });

        return () => {
            socket.off("connect");
            socket.off("disconnect");
            socket.off("chat_message");
        };
    }, []);

    const sendMessage = () => {
        if (input.trim() !== "") {
            socket.emit("chat_message", input);
            setInput("");
        }
    };

    return (
        <div style={{ padding: "20px" }}>
            <h2>Socket.IO React Test</h2>
            <p>Status: {isConnected ? "🟢 Connected" : "🔴 Disconnected"}</p>

            <div style={{ marginBottom: "10px" }}>
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type message..."
                />
                <button onClick={sendMessage}>Send</button>
            </div>

            <div>
                <h3>Messages:</h3>
                <ul>
                    {messages.map((msg, i) => (
                        <li key={i}>{msg}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
