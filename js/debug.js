/**
 * デバッグシステム
 * ターミナルにログを出力する仕組み
 */

class DebugLogger {
    constructor() {
        this.logs = [];
        this.enabled = true;
        this.startTime = Date.now();
    }

    log(level, message, data = null) {
        if (!this.enabled) return;

        const timestamp = new Date().toISOString();
        const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(3);
        const logEntry = {
            timestamp,
            elapsed,
            level,
            message,
            data
        };

        this.logs.push(logEntry);

        // ターミナルに出力（Node.js環境の場合）
        if (typeof process !== 'undefined' && process.stdout) {
            const logString = this.formatLog(logEntry);
            process.stdout.write(logString + '\n');
        } else {
            // ブラウザ環境ではコンソールに出力
            const logString = this.formatLog(logEntry);
            console.log(logString);
        }
    }

    formatLog(entry) {
        const levelColor = {
            'INFO': '\x1b[36m',    // Cyan
            'WARN': '\x1b[33m',    // Yellow
            'ERROR': '\x1b[31m',   // Red
            'DEBUG': '\x1b[35m',   // Magenta
            'SUCCESS': '\x1b[32m'  // Green
        };
        const reset = '\x1b[0m';
        const level = entry.level;
        const color = levelColor[level] || '';

        return `${color}[${entry.elapsed}s] [${level}]${reset} ${entry.message}${entry.data ? ' ' + JSON.stringify(entry.data) : ''}`;
    }

    info(message, data) {
        this.log('INFO', message, data);
    }

    warn(message, data) {
        this.log('WARN', message, data);
    }

    error(message, data) {
        this.log('ERROR', message, data);
    }

    debug(message, data) {
        this.log('DEBUG', message, data);
    }

    success(message, data) {
        this.log('SUCCESS', message, data);
    }

    getLogs() {
        return this.logs;
    }

    clearLogs() {
        this.logs = [];
    }

    exportLogs() {
        return JSON.stringify(this.logs, null, 2);
    }
}

// グローバルインスタンス
const debugLogger = new DebugLogger();

// ブラウザ環境でのログ出力を強化
if (typeof window !== 'undefined') {
    window.debugLogger = debugLogger;
    
    // ページロード時にログを開始
    window.addEventListener('load', () => {
        debugLogger.info('ページが読み込まれました');
    });

    // エラーをキャッチ
    window.addEventListener('error', (event) => {
        debugLogger.error('JavaScriptエラー', {
            message: event.message,
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno
        });
    });
}

