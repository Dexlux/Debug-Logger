import * as vscode from 'vscode';

export class LineCounter {
    private static readonly COUNTER_KEY = 'debugLogger.lineCounters';
    
    constructor(private context: vscode.ExtensionContext) {}
    
    /**
     * 获取文件的当前行号计数
     */
    getLineNumber(filePath: string, startLineNumber: number = 1): number {
        const counters = this.getCounters();
        const currentCount = counters[filePath] || startLineNumber;
        
        // 更新计数器
        counters[filePath] = currentCount + 1;
        this.saveCounters(counters);
        
        return currentCount;
    }
    
    /**
     * 重置文件的行号计数
     */
    resetLineNumber(filePath: string, startLineNumber: number = 1): void {
        const counters = this.getCounters();
        counters[filePath] = startLineNumber;
        this.saveCounters(counters);
    }
    
    /**
     * 重置所有文件的行号计数
     */
    resetAllLineNumbers(startLineNumber: number = 1): void {
        const counters = this.getCounters();
        for (const filePath in counters) {
            counters[filePath] = startLineNumber;
        }
        this.saveCounters(counters);
    }
    
    /**
     * 获取文件的当前计数（不递增）
     */
    getCurrentCount(filePath: string, startLineNumber: number = 1): number {
        const counters = this.getCounters();
        return counters[filePath] || startLineNumber;
    }
    
    /**
     * 删除文件的计数记录
     */
    removeFileCounter(filePath: string): void {
        const counters = this.getCounters();
        delete counters[filePath];
        this.saveCounters(counters);
    }
    
    /**
     * 获取所有计数器
     */
    private getCounters(): { [filePath: string]: number } {
        return this.context.globalState.get(LineCounter.COUNTER_KEY, {});
    }
    
    /**
     * 保存计数器
     */
    private saveCounters(counters: { [filePath: string]: number }): void {
        this.context.globalState.update(LineCounter.COUNTER_KEY, counters);
    }
    
    /**
     * 获取所有文件的计数信息
     */
    getAllCounters(): { [filePath: string]: number } {
        return this.getCounters();
    }
}