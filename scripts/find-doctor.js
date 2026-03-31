#!/usr/bin/env node
/**
 * 查询中医名家
 */

const { searchDoctor } = require('./daily-health.js');

function main() {
  const args = process.argv.slice(2);
  const name = args[0];
  
  if (!name) {
    console.log('用法: node find-doctor.js <医家姓名>');
    console.log('当前已收录: 李时珍 张仲景 孙思邈 扁鹊 华佗 叶天士 吴鞠通');
    process.exit(0);
  }
  
  console.log(searchDoctor(name));
}

main();
