/**
 * ストレージ管理
 * ローカルストレージを使用してデータを永続化
 */

class StorageManager {
    constructor() {
        this.storageKey = 'stealth-chat-data';
        this.debugLogger = window.debugLogger || { info: () => {}, error: () => {} };
    }

    // データを保存
    save(data) {
        try {
            const jsonData = JSON.stringify(data);
            localStorage.setItem(this.storageKey, jsonData);
            this.debugLogger.info('データを保存しました', { size: jsonData.length });
            return true;
        } catch (error) {
            this.debugLogger.error('データの保存に失敗しました', { error: error.message });
            return false;
        }
    }

    // データを読み込み
    load() {
        try {
            const jsonData = localStorage.getItem(this.storageKey);
            if (jsonData) {
                const data = JSON.parse(jsonData);
                this.debugLogger.info('データを読み込みました', { size: jsonData.length });
                return data;
            }
            this.debugLogger.info('保存されたデータがありません');
            return null;
        } catch (error) {
            this.debugLogger.error('データの読み込みに失敗しました', { error: error.message });
            return null;
        }
    }

    // メッセージを保存
    saveMessages(messages) {
        const data = this.load() || {};
        data.messages = messages;
        return this.save(data);
    }

    // メッセージを読み込み
    loadMessages() {
        const data = this.load();
        return data && data.messages ? data.messages : [];
    }

    // 全データを削除
    clear() {
        try {
            localStorage.removeItem(this.storageKey);
            this.debugLogger.info('全データを削除しました');
            return true;
        } catch (error) {
            this.debugLogger.error('データの削除に失敗しました', { error: error.message });
            return false;
        }
    }

    // ストレージの使用状況を取得
    getStorageInfo() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return {
                size: data ? new Blob([data]).size : 0,
                available: true
            };
        } catch (error) {
            return {
                size: 0,
                available: false,
                error: error.message
            };
        }
    }
}

// グローバルインスタンス
const storageManager = new StorageManager();

