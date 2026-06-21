#!/usr/bin/env node

/**
 * 抖音视频数据导出工具
 * 
 * 用法:
 *   node src/export-data.mjs --profile ~/.hermes/chrome-profile
 * 
 * 参数:
 *   --profile <path>   Playwright 配置路径（必填）
 *   --output <path>    输出文件路径（默认: ~/douyin_videos_data.json）
 */

import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

function parseArgs() {
  const args = process.argv.slice(2);
  const config = {
    profile: '',
    output: path.join(os.homedir(), 'douyin_videos_data.json'),
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--profile':
        config.profile = args[++i];
        break;
      case '--output':
        config.output = args[++i];
        break;
    }
  }

  return config;
}

async function main() {
  const config = parseArgs();

  if (!config.profile) {
    console.error('错误: 必须指定 --profile 参数');
    process.exit(1);
  }

  const userDataDir = config.profile.replace('~', os.homedir());

  console.log('\n🚀 启动抖音数据导出\n');

  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    timeout: 60000,
  });
  const page = context.pages()[0] || await context.newPage();

  try {
    // 打开数据中心
    console.log('1. 打开数据中心...');
    await page.goto('https://creator.douyin.com/creator-micro/data-center/content', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await page.waitForTimeout(10000);

    // 切换到投稿作品标签
    console.log('2. 切换到投稿作品标签...');
    try {
      await page.getByText('投稿作品').click({ timeout: 5000 });
      await page.waitForTimeout(3000);
      console.log('  ✅ 已切换到投稿作品');
    } catch (e) {
      console.log('  ⚠️ 未找到投稿作品标签');
    }

    // 找导出按钮
    console.log('3. 找导出按钮...');
    const exportButtons = page.locator('button:has-text("导出数据")');
    const buttonCount = await exportButtons.count();
    console.log('  找到 ' + buttonCount + ' 个导出按钮');

    // 点击第二个按钮（投稿表现区域）
    if (buttonCount >= 2) {
      console.log('  点击第2个导出按钮（投稿表现）...');
      const downloadPromise = page.waitForEvent('download', { timeout: 10000 }).catch(() => null);
      await exportButtons.nth(1).click();
      const download = await downloadPromise;

      if (download) {
        const downloadPath = path.join(os.homedir(), 'Downloads', 'videos_detail.xlsx');
        await download.saveAs(downloadPath);
        console.log('  ✅ 下载成功: ' + downloadPath);

        // 解析 Excel
        console.log('4. 解析 Excel 数据...');
        const XLSX = await import('xlsx');
        const workbook = XLSX.readFile(downloadPath);
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(worksheet);

        console.log('  数据行数: ' + data.length);

        // 保存为 JSON
        fs.writeFileSync(config.output, JSON.stringify(data, null, 2), 'utf8');
        console.log('5. 数据已保存到: ' + config.output);
      } else {
        console.log('  ⚠️ 未检测到下载');
      }
    }
  } finally {
    await context.close();
  }
}

main().catch((err) => {
  console.error('错误:', err.message);
  process.exit(1);
});
