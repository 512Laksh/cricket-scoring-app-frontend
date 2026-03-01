import { useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = window.location.origin; // uses Vite proxy in dev

/**
 * Custom hook to manage Socket.IO connection for live match updates.
 * @param {string|null} matchId – The match room to join
 * @returns {{ matchState, isConnected, refreshState }}
 */
const useSocket = (matchId) => {
    const [matchState, setMatchState] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const socketRef = useRef(null);

    useEffect(() => {
        // Create socket connection
        const socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnectionAttempts: 10,
            reconnectionDelay: 1000,
        });
        socketRef.current = socket;

        socket.on('connect', () => {
            setIsConnected(true);
            console.log('🔌 Socket connected:', socket.id);

            // Join match room if matchId is provided
            if (matchId) {
                socket.emit('joinMatch', { matchId });
            }
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
            console.log('❌ Socket disconnected');
        });

        // Listen for live match updates
        socket.on('matchUpdate', (data) => {
            console.log('📡 matchUpdate received');
            setMatchState(data);
        });

        // Listen for toss result
        socket.on('tossResult', (data) => {
            console.log('🪙 tossResult received');
            setMatchState((prev) => (prev ? { ...prev, toss: data } : prev));
        });

        socket.on('joined', (data) => {
            console.log('✅ Joined room:', data.matchId);
        });

        return () => {
            if (matchId) {
                socket.emit('leaveMatch', { matchId });
            }
            socket.disconnect();
        };
    }, [matchId]);

    /**
     * Force refresh: re-emit joinMatch to re-sync state from server.
     */
    const refreshState = useCallback(() => {
        if (socketRef.current && matchId) {
            socketRef.current.emit('joinMatch', { matchId });
        }
    }, [matchId]);

    return { matchState, setMatchState, isConnected, refreshState };
};

export default useSocket;
