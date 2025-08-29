import * as vscode from 'vscode';

export interface DebugLoggerConfig {
    template: string;
    startLineNumber: number;
    includeFileName: boolean;
    logMethod: string;
    insertKeybinding: string;
    removeKeybinding: string;
    resetKeybinding: string;
}

export class ConfigManager {
    private static readonly CONFIG_SECTION = 'debugLogger';
    
    /**
     * 获取配置
     */
    getConfig(): DebugLoggerConfig {
        const config = vscode.workspace.getConfiguration(ConfigManager.CONFIG_SECTION);
        
        return {
            template: config.get('template', "console.error('${fileName}', ${lineNumber})"),
            startLineNumber: config.get('startLineNumber', 1),
            includeFileName: config.get('includeFileName', true),
            logMethod: config.get('logMethod', 'console.error'),
            insertKeybinding: config.get('insertKeybinding', 'alt+d'),
            removeKeybinding: config.get('removeKeybinding', 'alt+c'),
            resetKeybinding: config.get('resetKeybinding', 'alt+r')
        };
    }
    
    /**
     * 更新配置
     */
    async updateConfig(key: keyof DebugLoggerConfig, value: any): Promise<void> {
        const config = vscode.workspace.getConfiguration(ConfigManager.CONFIG_SECTION);
        await config.update(key, value, vscode.ConfigurationTarget.Global);
    }
    
    /**
     * 批量更新配置
     */
    async updateConfigs(configs: Partial<DebugLoggerConfig>): Promise<void> {
        const config = vscode.workspace.getConfiguration(ConfigManager.CONFIG_SECTION);
        
        for (const [key, value] of Object.entries(configs)) {
            await config.update(key, value, vscode.ConfigurationTarget.Global);
        }
    }
    
    /**
     * 重置配置为默认值
     */
    async resetConfig(): Promise<void> {
        const defaultConfig: DebugLoggerConfig = {
            template: "console.error('${fileName}', ${lineNumber})",
            startLineNumber: 1,
            includeFileName: true,
            logMethod: 'console.error',
            insertKeybinding: 'alt+d',
            removeKeybinding: 'alt+c',
            resetKeybinding: 'alt+r'
        };
        
        await this.updateConfigs(defaultConfig);
    }
}