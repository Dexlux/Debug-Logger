// 测试文件 - 用于验证 Debug Logger 扩展功能

function testFunction() {
    // 在这里按 Alt+D 来插入调试日志
    const result = calculateSomething();
    
    // 可以在多个位置插入日志
    if (result > 0) {
        return result;
    }
    
    return 0;
}

function calculateSomething() {
    // 另一个测试函数
    const value = Math.random() * 100;
    return Math.floor(value);
}

class TestClass {
    constructor() {
        this.data = [];
    }
    
    addData(item) {
        // 在类方法中测试
        this.data.push(item);
    }
    
    getData() {
        return this.data;
    }
}

// 导出测试
module.exports = {
    testFunction,
    calculateSomething,
    TestClass
};