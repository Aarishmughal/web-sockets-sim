# Sockets in Web Development

## Overview

1. Client ---HTTP REQUEST WITH SPECIFIC HEADER `Upgrade: websocket`--> Server
2. Server ---HTTP RESPONSE WITH STATUS 101 Switching Protocols--> Client
3. WebSocket Connection Established
4. Data Frames can now be sent in both directions
   ....

## Key Concepts

1. Uses TCP for reliable communication
2. Full-duplex communication
3. Low latency
4. Persistent connection
5. Binary and text data support
6. Event-driven architecture

## Why use Socket.io?

Real web sockets are quite low-level, they only handle:

1. Opening a persistent connection
2. Sending and receiving messages

That’s it. They don’t handle things like:

1. Automatic reconnection if the connection drops
2. Fallbacks when WebSockets aren’t supported (older browsers, proxies, firewalls)
3. Rooms / namespaces to organise who gets which messages
4. Event-based communication instead of just raw text or binary

This is where Socket.IO (and similar libraries) come in. Socket.IO is basically a feature-rich wrapper around WebSockets. It gives you a higher-level API, reliability, and quality-of-life features.

So in short:

-   WebSocket = bare metal, efficient, but primitive
-   Socket.IO = WebSocket + extra features for real-world use

## Working Sketch

A basic working design looks like:

1. Client A connects (server stores “this socket belongs to Aarish”).
2. Client B connects (server stores “this socket belongs to Bilal”).
3. Aarish sends “Hello” → server checks who the recipient is (Bilal)
4. Server pushes “Hello” into Bilal’s socket.
5. Bilal’s client displays it.

## Working Map

1. Client Side

    - Include Socket.IO client library
        ```bash
        npm install socket.io-client
        ```
    - Connect to server
        ```javascript
        import { io } from "socket.io-client";
        //...
        const socket = io("http://localhost:3000");
        ```
    - Use Hooks to manage connection state & return socket instance
        ```javascript
        useEffect(() => {
            socket.on("connect", () => {
                setIsConnected(true);
                console.log("Connected to server:", socket.id);
            });
            socket.on("disconnect", () => {
                setIsConnected(false);
                console.log("Disconnected from server");
            });
            //...Listner method
            return () => {
                socket.off("connect");
                socket.off("disconnect");
                socket.off("chat_message");
            };
        }, []);
        ```
    - Listen for messages

        ```javascript
        useEffect(() => {
            //...
            socket.on("chat_message", (msg) => {
                setMessages((prev) => [...prev, msg]);
            });
            //...
        }, []);
        ```

        Here, `chat_message` is a custom event name. You can define your own event names for different types of messages. This is set in the server code.

    - Send messages
        ```javascript
        const sendMessage = () => {
            if (input.trim()) {
                socket.emit("chat_message", input);
                setInput("");
            }
        };
        ```

2. Server Side

    - Include Socket.IO server library
        ```bash
        npm install socket.io
        ```
    - Set up HTTP server and integrate Socket.IO

        ```javascript
        import express from "express";
        import http from "http";
        import { Server } from "socket.io";

        const app = express();
        const server = http.createServer(app);
        const io = new Server(server, {
            cors: {
                origin: "*",
            },
        });

        const PORT = process.env.PORT || 3000;
        server.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        });
        ```

    - Handle client connections and disconnections
        ```javascript
        io.on("connection", (socket) => {
            console.log("A user connected:", socket.id);
            socket.on("disconnect", () => {
                console.log("A user disconnected:", socket.id);
            });
        });
        ```
    - Listen for messages and broadcast to all clients
        ```javascript
        io.on("connection", (socket) => {
            //...
            socket.on("chat_message", (msg) => {
                console.log("Message received:", msg);
                io.emit("chat_message", msg); // broadcast to all clients
            });
            //...
        });
        ```
