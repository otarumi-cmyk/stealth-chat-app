/**
 * ステルス機能
 * 特定の数式でチャットモードに切り替え、1分後に自動で電卓に戻る
 */

class StealthManager {
    constructor() {
        this.activationSequence = '114514='; // アクティベーション数式
        this.autoReturnTime = 60000; // 1分（ミリ秒）
        this.autoReturnTimer = null;
        this.chatModeStartTime = null;
        this.debugLogger = window.debugLogger || { info: () => {}, warn: () => {}, error: () => {} };
        this.calculator = null;
        this.chatManager = null;

        this.debugLogger.info('ステルス機能が初期化されました', { activationSequence: this.activationSequence });
    }

    // 電卓インスタンスを設定
    setCalculator(calc) {
        this.calculator = calc;
    }

    // チャットマネージャーを設定
    setChatManager(chat) {
        this.chatManager = chat;
    }

    // 入力シーケンスをチェック
    checkInputSequence(sequence) {
        // シーケンスが長すぎる場合は、最後のN文字だけをチェック
        const checkLength = this.activationSequence.length;
        const lastChars = sequence.length >= checkLength 
            ? sequence.slice(-checkLength) 
            : sequence;
        
        if (lastChars === this.activationSequence) {
            this.debugLogger.success('アクティベーション数式が検出されました', { 
                sequence: lastChars,
                fullSequence: sequence 
            });
            this.switchToChatMode();
            return true;
        }
        
        // デバッグ用：シーケンスの最後の部分をログに記録
        if (sequence.length > 0) {
            this.debugLogger.debug('入力シーケンスをチェック', { 
                lastChars: lastChars,
                target: this.activationSequence 
            });
        }
        
        return false;
    }

    // チャットモードに切り替え
    switchToChatMode() {
        const calculatorMode = document.getElementById('calculator-mode');
        const chatMode = document.getElementById('chat-mode');

        if (!calculatorMode || !chatMode) {
            this.debugLogger.error('モード要素が見つかりません');
            return;
        }

        calculatorMode.classList.remove('active');
        chatMode.classList.add('active');

        // 入力シーケンスをリセット
        if (this.calculator) {
            this.calculator.resetInputSequence();
        }

        // タイマーを開始
        this.startAutoReturnTimer();

        this.debugLogger.info('チャットモードに切り替わりました');
    }

    // 電卓モードに切り替え
    switchToCalculatorMode() {
        const calculatorMode = document.getElementById('calculator-mode');
        const chatMode = document.getElementById('chat-mode');

        if (!calculatorMode || !chatMode) {
            this.debugLogger.error('モード要素が見つかりません');
            return;
        }

        chatMode.classList.remove('active');
        calculatorMode.classList.add('active');

        // タイマーをクリア
        this.clearAutoReturnTimer();

        // 入力シーケンスをリセット
        if (this.calculator) {
            this.calculator.resetInputSequence();
        }

        this.debugLogger.info('電卓モードに切り替わりました');
    }

    // 自動戻りタイマーを開始
    startAutoReturnTimer() {
        // 既存のタイマーをクリア
        this.clearAutoReturnTimer();

        this.chatModeStartTime = Date.now();
        this.debugLogger.info('自動戻りタイマーを開始しました', { returnTime: this.autoReturnTime / 1000 + '秒後' });

        this.autoReturnTimer = setTimeout(() => {
            this.debugLogger.warn('自動戻りタイマーが発動しました');
            this.switchToCalculatorMode();
        }, this.autoReturnTime);
    }

    // 自動戻りタイマーをクリア
    clearAutoReturnTimer() {
        if (this.autoReturnTimer) {
            clearTimeout(this.autoReturnTimer);
            this.autoReturnTimer = null;
            const elapsed = this.chatModeStartTime ? ((Date.now() - this.chatModeStartTime) / 1000).toFixed(1) : 0;
            this.debugLogger.debug('自動戻りタイマーをクリアしました', { elapsed: elapsed + '秒' });
        }
        this.chatModeStartTime = null;
    }

    // 残り時間を取得（デバッグ用）
    getRemainingTime() {
        if (!this.chatModeStartTime || !this.autoReturnTimer) {
            return null;
        }
        const elapsed = Date.now() - this.chatModeStartTime;
        return Math.max(0, this.autoReturnTime - elapsed);
    }
}

// グローバルインスタンス
const stealthManager = new StealthManager();
window.stealthManager = stealthManager;

