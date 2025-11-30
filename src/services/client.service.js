import { io } from 'socket.io-client';

const ClientService = {
    socket: null,
    eventHandlers: new Map(),

    connect(url) {
        // Initialize Socket.io connection with options
        this.socket = io(url, {
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            transports: ['websocket', 'polling'],
            withCredentials: true
        });

        // Connection event handlers
        this.socket.on('connect', () => {
            console.log('Socket.io connected:', this.socket.id);
            this._emitEvent('connect');
        });

        this.socket.on('disconnect', (reason) => {
            console.log('Socket.io disconnected:', reason);
            this._emitEvent('disconnect', reason);
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket.io connection error:', error);
            this._emitEvent('connect_error', error);
        });

        this.socket.on('reconnect', (attemptNumber) => {
            console.log('Socket.io reconnected after', attemptNumber, 'attempts');
            this._emitEvent('reconnect', attemptNumber);
        });

        this.socket.on('reconnect_attempt', (attemptNumber) => {
            console.log('Socket.io reconnection attempt:', attemptNumber);
            this._emitEvent('reconnect_attempt', attemptNumber);
        });

        this.socket.on('reconnect_error', (error) => {
            console.error('Socket.io reconnection error:', error);
            this._emitEvent('reconnect_error', error);
        });

        this.socket.on('reconnect_failed', () => {
            console.error('Socket.io reconnection failed');
            this._emitEvent('reconnect_failed');
        });
    },

    _emitEvent(event, data) {
        const handlers = this.eventHandlers.get(event);
        if (handlers) {
            handlers.forEach(handler => handler(data));
        }
    },

    on(event, callback) {
        // For built-in connection events, use our internal handler
        const connectionEvents = ['connect', 'disconnect', 'connect_error', 'reconnect', 'reconnect_attempt', 'reconnect_error', 'reconnect_failed'];
        
        if (connectionEvents.includes(event)) {
            if (!this.eventHandlers.has(event)) {
                this.eventHandlers.set(event, []);
            }
            this.eventHandlers.get(event).push(callback);
        } else {
            // For custom events from the server, register directly on socket
            if (this.socket) {
                this.socket.on(event, callback);
            }
        }
    },

    off(event, callback) {
        const connectionEvents = ['connect', 'disconnect', 'connect_error', 'reconnect', 'reconnect_attempt', 'reconnect_error', 'reconnect_failed'];
        
        if (connectionEvents.includes(event)) {
            const handlers = this.eventHandlers.get(event);
            if (handlers) {
                const index = handlers.indexOf(callback);
                if (index > -1) {
                    handlers.splice(index, 1);
                }
            }
        } else {
            if (this.socket) {
                this.socket.off(event, callback);
            }
        }
    },

    send(type, payload) {
        if (this.socket && this.socket.connected) {
            this.socket.emit(type, payload);
        } else {
            console.warn('Cannot send message: Socket is not connected');
        }
    },

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
        this.eventHandlers.clear();
    },

    isConnected() {
        return this.socket && this.socket.connected;
    }
};

export default ClientService;
