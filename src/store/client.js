import ClientService from '@/services/client.service';
import { WS_SERVER } from '@/common/config';

export default {
    namespaced: true,
    state: {
        connected: false,
        ready: false,
        error: null,
        user: null,
        room: null,
        messages: []
    },
    mutations: {
        updateStatus(state, value) {
            state.connected = value;
        },
        updateReady(state, value) {
            state.ready = value;
        },
        updateError(state, value) {
            state.error = value;
        },
        updateUser(state, value) {
            state.user = value;
        },
        updateRoom(state, value) {
            state.room = value;
        },
        updateMessages(state, value) {
            state.messages = [
                ...state.messages,
                value
            ];
        },
        clearMessages(state) {
            state.messages = [];
        }
    },
    actions: {
        start({ commit }) {
            ClientService.connect(WS_SERVER);
            
            // Connection events
            ClientService.on('connect', () => commit('updateStatus', true));
            ClientService.on('disconnect', () => {
                commit('updateStatus', false);
                commit('updateReady', false);
            });
            ClientService.on('connect_error', (error) => {
                console.error('Connection error:', error);
                commit('updateStatus', false);
            });
            
            // Server events
            ClientService.on('ready', ({ user }) => {
                commit('updateReady', true);
                commit('updateUser', user);
            });
            ClientService.on('user', ({ user }) => commit('updateUser', user));
            ClientService.on('error', error => commit('updateError', error));
            ClientService.on('room', room => {
                commit('updateRoom', room);
                commit('clearMessages');
            });
            ClientService.on('sync', room => commit('updateRoom', room));
            ClientService.on('message', message => commit('updateMessages', message));
        }
    }
};
