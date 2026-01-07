/**
 * チャット機能
 */

class ChatManager {
    constructor() {
        this.messagesContainer = document.getElementById('chat-messages');
        this.inputField = document.getElementById('chat-input');
        this.sendButton = document.getElementById('send-button');
        this.backButton = document.getElementById('back-to-calculator');
        this.messages = [];
        this.debugLogger = window.debugLogger || { info: () => {}, error: () => {} };
        this.storageManager = window.storageManager || null;

        this.initializeChat();
        this.loadMessages();
        this.debugLogger.info('チャットが初期化されました');
    }

    initializeChat() {
        // 送信ボタン
        if (this.sendButton) {
            this.sendButton.addEventListener('click', () => this.sendMessage());
        }

        // Enterキーで送信
        if (this.inputField) {
            this.inputField.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });
        }

        // 戻るボタン
        if (this.backButton) {
            this.backButton.addEventListener('click', () => {
                this.debugLogger.info('電卓モードに戻る');
                if (window.stealthManager) {
                    window.stealthManager.switchToCalculatorMode();
                }
            });
        }
    }

    sendMessage() {
        const text = this.inputField.value.trim();
        if (!text) return;

        const message = {
            id: Date.now().toString(),
            text: text,
            timestamp: Date.now(),
            type: 'sent'
        };

        this.addMessage(message);
        this.messages.push(message);
        this.saveMessages();

        this.inputField.value = '';
        this.inputField.focus();

        this.debugLogger.debug('メッセージを送信', { id: message.id, text: text.substring(0, 20) + '...' });
    }

    addMessage(message) {
        if (!this.messagesContainer) return;

        const messageElement = document.createElement('div');
        messageElement.className = `message ${message.type}`;
        messageElement.dataset.id = message.id;

        const textElement = document.createElement('div');
        textElement.textContent = message.text;

        const timeElement = document.createElement('div');
        timeElement.className = 'message-time';
        timeElement.textContent = this.formatTime(message.timestamp);

        messageElement.appendChild(textElement);
        messageElement.appendChild(timeElement);

        this.messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    }

    scrollToBottom() {
        if (this.messagesContainer) {
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }
    }

    loadMessages() {
        if (this.storageManager) {
            const savedMessages = this.storageManager.loadMessages();
            if (savedMessages && savedMessages.length > 0) {
                this.messages = savedMessages;
                this.messages.forEach(message => {
                    this.addMessage(message);
                });
                this.debugLogger.info('メッセージを読み込みました', { count: this.messages.length });
            }
        }
    }

    saveMessages() {
        if (this.storageManager) {
            this.storageManager.saveMessages(this.messages);
        }
    }

    clearMessages() {
        this.messages = [];
        if (this.messagesContainer) {
            this.messagesContainer.innerHTML = '';
        }
        this.saveMessages();
        this.debugLogger.info('メッセージをクリアしました');
    }

    renderMessages() {
        if (!this.messagesContainer) return;
        this.messagesContainer.innerHTML = '';
        this.messages.forEach(message => {
            this.addMessage(message);
        });
    }
}

// グローバルインスタンス
let chatManager = null;

