import * as vscode from 'vscode';
import { ConfigManager } from './config/configManager';
import { InsertLogCommand } from './commands/insertLog';
import { RemoveLogCommand } from './commands/removeLog';
import { ConfigPanelProvider } from './webview/configPanel';

export function activate(context: vscode.ExtensionContext) {
    console.log('Debug Logger 扩展已激活');

    // 初始化配置管理器
    const configManager = new ConfigManager();
    
    // 初始化命令处理器
    const insertLogCommand = new InsertLogCommand(configManager, context);
    const removeLogCommand = new RemoveLogCommand(configManager);
    
    // 注册命令
    const insertLogDisposable = vscode.commands.registerCommand(
        'debugLogger.insertLog',
        () => insertLogCommand.execute()
    );
    
    const removeLogDisposable = vscode.commands.registerCommand(
        'debugLogger.removeLog',
        () => removeLogCommand.execute()
    );
    
    // 注册重置计数器命令
    const resetCounterDisposable = vscode.commands.registerCommand(
        'debugLogger.resetCounter',
        () => insertLogCommand.resetCounter()
    );
    
    // 注册配置面板命令
    const configPanelProvider = new ConfigPanelProvider(context.extensionUri, configManager);
    const openConfigDisposable = vscode.commands.registerCommand(
        'debugLogger.openConfig',
        () => configPanelProvider.show()
    );
    
    // 添加到订阅列表
    context.subscriptions.push(
        insertLogDisposable,
        removeLogDisposable,
        resetCounterDisposable,
        openConfigDisposable
    );
}

export function deactivate() {
    console.log('Debug Logger 扩展已停用');
}