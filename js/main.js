/**
 * メインアプリケーション
 * すべてのモジュールを統合
 */

(function() {
    const debugLogger = window.debugLogger || { info: () => {}, error: () => {} };
    
    debugLogger.info('アプリケーションを初期化しています...');

    // DOMが読み込まれた後に実行
    document.addEventListener('DOMContentLoaded', () => {
        debugLogger.info('DOMが読み込まれました');

        try {
            // 電卓を初期化
            calculator = new Calculator();
            debugLogger.success('電卓が初期化されました');

            // チャットを初期化
            chatManager = new ChatManager();
            debugLogger.success('チャットが初期化されました');

            // ステルス機能にインスタンスを設定
            stealthManager.setCalculator(calculator);
            stealthManager.setChatManager(chatManager);
            debugLogger.success('ステルス機能が設定されました');

            // 電卓の入力シーケンスを監視
            const originalInputNumber = calculator.inputNumber.bind(calculator);
            calculator.inputNumber = function(number) {
                originalInputNumber(number);
                const sequence = calculator.getInputSequence();
                stealthManager.checkInputSequence(sequence);
            };

            // 等号ボタンの処理をオーバーライド
            const originalHandleOperator = calculator.handleOperator.bind(calculator);
            calculator.handleOperator = function(action) {
                originalHandleOperator(action);
                if (action === 'equals') {
                    const sequence = calculator.getInputSequence();
                    stealthManager.checkInputSequence(sequence);
                }
            };

            debugLogger.success('アプリケーションの初期化が完了しました');

            // 初期化完了をログに記録
            const initTime = performance.now();
            debugLogger.info('初期化時間', { time: initTime.toFixed(2) + 'ms' });

        } catch (error) {
            debugLogger.error('初期化中にエラーが発生しました', {
                message: error.message,
                stack: error.stack
            });
        }
    });

    // ページアンロード時にタイマーをクリア
    window.addEventListener('beforeunload', () => {
        if (stealthManager) {
            stealthManager.clearAutoReturnTimer();
        }
        debugLogger.info('ページをアンロードしています');
    });

    // エラーハンドリング
    window.addEventListener('error', (event) => {
        debugLogger.error('実行時エラー', {
            message: event.message,
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            error: event.error
        });
    });

    // 未処理のPromise拒否をキャッチ
    window.addEventListener('unhandledrejection', (event) => {
        debugLogger.error('未処理のPromise拒否', {
            reason: event.reason
        });
    });

})();

