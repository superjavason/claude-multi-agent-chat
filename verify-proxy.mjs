#!/usr/bin/env node

/**
 * 验证代理配置脚本
 * 运行此脚本以检查代理配置是否正确
 */

import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

console.log('🔍 检查代理配置...\n');

// 检查必要的文件是否存在
const files = [
  'lib/proxy-config.ts',
  'instrumentation.ts',
  'next.config.ts',
  '.env.local',
];

let allFilesExist = true;
for (const file of files) {
  const exists = existsSync(file);
  console.log(`${exists ? '✅' : '❌'} ${file} ${exists ? '存在' : '缺失'}`);
  if (!exists && file === '.env.local') {
    console.log('   💡 提示: 运行 cp env.example .env.local 创建配置文件');
  }
  if (!exists) allFilesExist = false;
}

console.log('');

if (!allFilesExist) {
  console.log('❌ 部分必要文件缺失\n');
  process.exit(1);
}

// 检查 .env.local 中的代理配置
const envContent = readFileSync('.env.local', 'utf-8');
const hasHttpsProxy = /^HTTPS_PROXY=.+$/m.test(envContent);
const hasHttpProxy = /^HTTP_PROXY=.+$/m.test(envContent);

console.log('📋 环境变量配置:');
console.log(`   ${hasHttpsProxy ? '✅' : 'ℹ️ '} HTTPS_PROXY ${hasHttpsProxy ? '已配置' : '未配置'}`);
console.log(`   ${hasHttpProxy ? '✅' : 'ℹ️ '} HTTP_PROXY ${hasHttpProxy ? '已配置' : '未配置'}`);

if (!hasHttpsProxy && !hasHttpProxy) {
  console.log('\n   ℹ️  未检测到代理配置');
  console.log('   如果你的网络环境需要代理，请在 .env.local 中添加:');
  console.log('   HTTPS_PROXY=http://your-proxy-server:port');
  console.log('   HTTP_PROXY=http://your-proxy-server:port');
}

console.log('\n✅ 代理配置检查完成！');
console.log('\n当你启动应用时:');
console.log('  - Next.js 会通过 instrumentation.ts 自动加载代理配置');
console.log('  - WebSocket 服务器会在启动时加载代理配置');
console.log('  - 所有 Agent 调用 Claude API 时都会使用代理');
console.log('\n运行 pnpm dev:all 启动应用');

