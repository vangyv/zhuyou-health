#!/usr/bin/env node
/**
 * 二十四节气养生查询
 */

const { solarTerms, zhuYouMethods } = require('./daily-health.js');

function main() {
  console.log('# 二十四节气祝由养生

当前收录所有节气养生方向：

');
  Object.keys(solarTerms).forEach(term => {
    const info = solarTerms[term];
    const method = zhuYouMethods[info.zhuyou] || null;
    console.log(`## ${term}
- 养生方向：**${info.yang sheng}**
- 祝由方法：${info.zhuyou}
${method ? `- 方法：${method.method.split('\n')[0]}...\n' : ''}`);
  });
}

main();
