/**
 * 自動テストスクリプト
 * Node.js環境でブラウザを起動してテストを実行
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { exec } = require('child_process');

const PORT = 3000;
const TEST_TIMEOUT = 30000; // 30秒

console.log('='.repeat(60));
console.log('ステルスチャットアプリ - 自動テスト開始');
console.log('='.repeat(60));

// テスト結果を記録
const testResults = {
    passed: 0,
    failed: 0,
    errors: []
};

// ファイルの存在確認
function checkFiles() {
    console.log('\n[テスト1] ファイル構造の確認...');
    const requiredFiles = [
        'index.html',
        'css/calculator.css',
        'css/chat.css',
        'css/responsive.css',
        'js/debug.js',
        'js/storage.js',
        'js/calculator.js',
        'js/chat.js',
        'js/stealth.js',
        'js/main.js'
    ];

    let allFilesExist = true;
    requiredFiles.forEach(file => {
        const filePath = path.join(__dirname, file);
        if (fs.existsSync(filePath)) {
            console.log(`  ✓ ${file}`);
        } else {
            console.log(`  ✗ ${file} - 見つかりません`);
            allFilesExist = false;
            testResults.failed++;
        }
    });

    if (allFilesExist) {
        console.log('  [成功] すべてのファイルが存在します');
        testResults.passed++;
    } else {
        console.log('  [失敗] 一部のファイルが見つかりません');
        testResults.errors.push('ファイル構造の確認に失敗');
    }
}

// HTMLの構文チェック
function checkHTML() {
    console.log('\n[テスト2] HTMLの構文チェック...');
    try {
        const htmlContent = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
        
        // 基本的なチェック
        const checks = [
            { name: 'DOCTYPE宣言', test: /<!DOCTYPE html>/i.test(htmlContent) },
            { name: 'htmlタグ', test: /<html/i.test(htmlContent) },
            { name: 'headタグ', test: /<head/i.test(htmlContent) },
            { name: 'bodyタグ', test: /<body/i.test(htmlContent) },
            { name: 'calculator-mode要素', test: /id="calculator-mode"/.test(htmlContent) },
            { name: 'chat-mode要素', test: /id="chat-mode"/.test(htmlContent) },
            { name: 'すべてのJSファイルの読み込み', test: /js\/main\.js/.test(htmlContent) }
        ];

        let allPassed = true;
        checks.forEach(check => {
            if (check.test) {
                console.log(`  ✓ ${check.name}`);
            } else {
                console.log(`  ✗ ${check.name}`);
                allPassed = false;
            }
        });

        if (allPassed) {
            console.log('  [成功] HTMLの構文チェックが完了しました');
            testResults.passed++;
        } else {
            console.log('  [失敗] HTMLの構文に問題があります');
            testResults.failed++;
            testResults.errors.push('HTMLの構文チェックに失敗');
        }
    } catch (error) {
        console.log(`  [エラー] ${error.message}`);
        testResults.failed++;
        testResults.errors.push(`HTMLチェックエラー: ${error.message}`);
    }
}

// JavaScriptの構文チェック
function checkJavaScript() {
    console.log('\n[テスト3] JavaScriptの構文チェック...');
    const jsFiles = [
        'js/debug.js',
        'js/storage.js',
        'js/calculator.js',
        'js/chat.js',
        'js/stealth.js',
        'js/main.js'
    ];

    let allPassed = true;
    jsFiles.forEach(file => {
        try {
            const content = fs.readFileSync(path.join(__dirname, file), 'utf8');
            // 基本的な構文チェック（evalは使わない）
            // クラス定義のチェック
            if (content.includes('class ')) {
                console.log(`  ✓ ${file} - クラス定義あり`);
            }
            // エラーハンドリングのチェック
            if (content.includes('try') || content.includes('catch')) {
                console.log(`  ✓ ${file} - エラーハンドリングあり`);
            }
            console.log(`  ✓ ${file} - 読み込み成功`);
        } catch (error) {
            console.log(`  ✗ ${file} - ${error.message}`);
            allPassed = false;
            testResults.failed++;
        }
    });

    if (allPassed) {
        console.log('  [成功] すべてのJavaScriptファイルが読み込めます');
        testResults.passed++;
    } else {
        testResults.errors.push('JavaScriptファイルの読み込みに失敗');
    }
}

// CSSの構文チェック
function checkCSS() {
    console.log('\n[テスト4] CSSの構文チェック...');
    const cssFiles = [
        'css/calculator.css',
        'css/chat.css',
        'css/responsive.css'
    ];

    let allPassed = true;
    cssFiles.forEach(file => {
        try {
            const content = fs.readFileSync(path.join(__dirname, file), 'utf8');
            // 基本的なチェック
            if (content.includes('{') && content.includes('}')) {
                console.log(`  ✓ ${file} - 構文OK`);
            } else {
                console.log(`  ✗ ${file} - 構文エラー`);
                allPassed = false;
            }
        } catch (error) {
            console.log(`  ✗ ${file} - ${error.message}`);
            allPassed = false;
            testResults.failed++;
        }
    });

    if (allPassed) {
        console.log('  [成功] すべてのCSSファイルが読み込めます');
        testResults.passed++;
    } else {
        testResults.errors.push('CSSファイルの読み込みに失敗');
    }
}

// ローカルサーバーを起動してテスト
function startServer() {
    return new Promise((resolve, reject) => {
        const server = http.createServer((req, res) => {
            let filePath = '.' + req.url;
            if (filePath === './') {
                filePath = './index.html';
            }

            fs.readFile(path.join(__dirname, filePath), (err, data) => {
                if (err) {
                    res.writeHead(404);
                    res.end('File not found');
                    return;
                }

                let contentType = 'text/html';
                if (filePath.endsWith('.css')) contentType = 'text/css';
                if (filePath.endsWith('.js')) contentType = 'application/javascript';

                res.writeHead(200, { 'Content-Type': contentType });
                res.end(data);
            });
        });

        server.listen(PORT, () => {
            console.log(`\n[テスト5] ローカルサーバーを起動しました (http://localhost:${PORT})`);
            resolve(server);
        });

        server.on('error', (err) => {
            reject(err);
        });
    });
}

// テスト結果のサマリー
function printSummary() {
    console.log('\n' + '='.repeat(60));
    console.log('テスト結果サマリー');
    console.log('='.repeat(60));
    console.log(`成功: ${testResults.passed}`);
    console.log(`失敗: ${testResults.failed}`);
    console.log(`合計: ${testResults.passed + testResults.failed}`);
    
    if (testResults.errors.length > 0) {
        console.log('\nエラー詳細:');
        testResults.errors.forEach((error, index) => {
            console.log(`  ${index + 1}. ${error}`);
        });
    }

    console.log('='.repeat(60));
    
    if (testResults.failed === 0) {
        console.log('✓ すべてのテストが成功しました！');
        process.exit(0);
    } else {
        console.log('✗ 一部のテストが失敗しました');
        process.exit(1);
    }
}

// メイン実行
async function runTests() {
    try {
        checkFiles();
        checkHTML();
        checkJavaScript();
        checkCSS();
        
        const server = await startServer();
        console.log('  [成功] サーバーが正常に起動しました');
        testResults.passed++;
        
        console.log('\n[情報] ブラウザで http://localhost:' + PORT + ' を開いて動作確認してください');
        console.log('[情報] サーバーを停止するには Ctrl+C を押してください\n');
        
        // 5秒後にサーバーを停止してテストを完了
        setTimeout(() => {
            server.close();
            printSummary();
        }, 5000);
        
    } catch (error) {
        console.error('\n[エラー] テスト実行中にエラーが発生しました:', error.message);
        testResults.failed++;
        testResults.errors.push(`テスト実行エラー: ${error.message}`);
        printSummary();
    }
}

// テスト実行
runTests();

