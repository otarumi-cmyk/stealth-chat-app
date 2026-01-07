/**
 * 電卓機能
 */

class Calculator {
    constructor() {
        this.display = document.getElementById('calculator-display');
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForNewValue = false;
        this.debugLogger = window.debugLogger || { info: () => {}, debug: () => {} };
        this.inputSequence = ''; // 入力シーケンスを追跡（ステルス機能用）
        
        this.initializeButtons();
        this.debugLogger.info('電卓が初期化されました');
    }

    initializeButtons() {
        // 数字ボタン
        document.querySelectorAll('.btn-number[data-number]').forEach(button => {
            button.addEventListener('click', () => {
                const number = button.getAttribute('data-number');
                this.inputNumber(number);
            });
        });

        // 演算子ボタン
        document.querySelectorAll('.btn-operator[data-action]').forEach(button => {
            button.addEventListener('click', () => {
                const action = button.getAttribute('data-action');
                this.handleOperator(action);
            });
        });

        // その他のボタン
        const clearBtn = document.querySelector('.btn-clear');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clear());
        }

        const decimalBtn = document.querySelector('[data-action="decimal"]');
        if (decimalBtn) {
            decimalBtn.addEventListener('click', () => this.inputDecimal());
        }

        // キーボード入力対応
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    inputNumber(number) {
        this.debugLogger.debug('数字を入力', { number });
        
        // ステルス機能用に入力シーケンスを記録
        this.inputSequence += number;
        
        if (this.waitingForNewValue) {
            this.currentValue = number;
            this.waitingForNewValue = false;
        } else {
            this.currentValue = this.currentValue === '0' ? number : this.currentValue + number;
        }
        this.updateDisplay();
    }

    inputDecimal() {
        this.debugLogger.debug('小数点を入力');
        if (this.waitingForNewValue) {
            this.currentValue = '0.';
            this.waitingForNewValue = false;
        } else if (this.currentValue.indexOf('.') === -1) {
            this.currentValue += '.';
        }
        this.updateDisplay();
    }

    handleOperator(action) {
        this.debugLogger.debug('演算子を処理', { action });
        
        // ステルス機能用に入力シーケンスを記録（等号のみ）
        if (action === 'equals') {
            this.inputSequence += '=';
        }
        // その他の演算子はシーケンスに追加しない（数字のみを追跡）

        const inputValue = parseFloat(this.currentValue);

        if (this.previousValue === null) {
            this.previousValue = inputValue;
        } else if (this.operation && !this.waitingForNewValue) {
            const currentValue = this.performCalculation();
            this.currentValue = String(currentValue);
            this.previousValue = currentValue;
            this.updateDisplay();
        }

        this.waitingForNewValue = true;
        this.operation = action === 'equals' ? null : action;
    }

    performCalculation() {
        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);

        if (isNaN(prev) || isNaN(current)) return current;

        switch (this.operation) {
            case 'add':
                return prev + current;
            case 'subtract':
                return prev - current;
            case 'multiply':
                return prev * current;
            case 'divide':
                return current !== 0 ? prev / current : 0;
            case 'percent':
                return prev * (current / 100);
            default:
                return current;
        }
    }

    clear() {
        this.debugLogger.debug('クリア');
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForNewValue = false;
        // 入力シーケンスはクリアしない（ステルス機能のため）
        // ただし、ACボタンを押した場合はリセット
        this.inputSequence = '';
        this.updateDisplay();
    }

    updateDisplay() {
        if (this.display) {
            // 長すぎる数値の処理
            let displayValue = this.currentValue;
            if (displayValue.length > 12) {
                displayValue = parseFloat(displayValue).toExponential(6);
            }
            this.display.textContent = displayValue;
        }
    }

    handleKeyboard(event) {
        const key = event.key;
        
        if (key >= '0' && key <= '9') {
            this.inputNumber(key);
        } else if (key === '.') {
            this.inputDecimal();
        } else if (key === '+') {
            this.handleOperator('add');
        } else if (key === '-') {
            this.handleOperator('subtract');
        } else if (key === '*') {
            this.handleOperator('multiply');
        } else if (key === '/') {
            event.preventDefault();
            this.handleOperator('divide');
        } else if (key === 'Enter' || key === '=') {
            event.preventDefault();
            this.handleOperator('equals');
        } else if (key === 'Escape' || key === 'c' || key === 'C') {
            this.clear();
        }
    }

    // 入力シーケンスを取得（ステルス機能用）
    getInputSequence() {
        return this.inputSequence;
    }

    // 入力シーケンスをリセット
    resetInputSequence() {
        this.inputSequence = '';
    }
}

// グローバルインスタンス
let calculator = null;

