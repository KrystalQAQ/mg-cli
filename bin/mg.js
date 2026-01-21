#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const { pull, push } = require('../lib/commands/pull-push');
const { clone } = require('../lib/commands/clone');
const { cd } = require('../lib/commands/cd');
const { status } = require('../lib/commands/status');
const { config } = require('../lib/commands/config');
const { list } = require('../lib/commands/list');
const { groupCmd } = require('../lib/commands/group');

const program = new Command();

program
  .name('mg')
  .description('一个带代理支持的 Git 命令行工具')
  .version('1.0.0');

// mg pull - 拉取代码
program
  .command('pull')
  .description('从远程仓库拉取代码')
  .option('-r, --remote <remote>', '远程仓库名称', 'origin')
  .action(pull);

// mg push - 推送代码
program
  .command('push')
  .description('推送代码到远程仓库')
  .option('-r, --remote <remote>', '远程仓库名称', 'origin')
  .option('-f, --force', '强制推送')
  .option('--no-set-upstream', '不设置上游分支')
  .action(push);

// mg clone - 克隆仓库
program
  .command('clone')
  .description('克隆远程仓库')
  .argument('[url]', '仓库 URL')
  .argument('[group]', '分组名称')
  .option('-d, --dir <path>', '目标目录')
  .option('-g, --group <name>', '分组名称')
  .option('--depth <depth>', '浅克隆深度')
  .option('-b, --branch <branch>', '克隆指定分支')
  .action(clone);

// mg cd - 切换仓库目录
program
  .command('cd')
  .description('切换到仓库目录 (需要配合 shell 函数使用)')
  .argument('[name]', '仓库名称')
  .option('-g, --group', '按分组显示')
  .action(cd);

// mg status - 查看状态
program
  .command('status')
  .alias('st')
  .description('查看仓库状态')
  .option('-a, --all', '显示所有仓库的状态')
  .action(status);

// mg config - 配置管理
program
  .command('config')
  .description('管理配置')
  .argument('[command]', '命令 (get|set|list|path|reset)')
  .argument('[value]', '配置值')
  .action(config);

// mg list - 列出仓库
program
  .command('list')
  .alias('ls')
  .description('列出仓库')
  .argument('[group]', '分组名称')
  .option('-g, --group', '按分组显示')
  .option('-v, --verbose', '显示详细信息')
  .action(list);

// mg group - 分组管理
program
  .command('group')
  .description('分组管理')
  .argument('[command]', '命令 (list|set-default|rename|delete)')
  .argument('[name]', '分组名称')
  .argument('[newName]', '新分组名称')
  .action(groupCmd);

// mg init - 初始化 shell 集成
program
  .command('init')
  .description('生成 shell 集成脚本')
  .option('--shell <type>', 'Shell 类型 (bash|zsh|powershell)', detectShell())
  .action(initShell);

program.parse();

async function initShell(options) {
  const { generateShellScript } = require('../lib/commands/cd');
  const fs = require('fs');
  const path = require('path');
  const os = require('os');

  console.log(chalk.cyan('\nmg Shell 集成\n'));

  if (options.shell === 'powershell') {
    // PowerShell
    const psScriptPath = path.join(__dirname, '..', 'lib', 'commands', 'cd-helper.ps1');
    const psContent = fs.readFileSync(psScriptPath, 'utf-8');

    console.log(chalk.gray('将以下内容添加到你的 PowerShell Profile 中:'));
    console.log(chalk.gray('($PROFILE)'));
    console.log();
    console.log(psContent);
    console.log();
    console.log(chalk.gray('编辑 Profile: notepad $PROFILE'));
  } else {
    // Bash/Zsh
    const { script } = generateShellScript();

    console.log(chalk.gray('将以下内容添加到你的 ~/.bashrc 或 ~/.zshrc 中:'));
    console.log();
    console.log(script);
    console.log();
    console.log(chalk.gray('然后运行: source ~/.bashrc (或 ~/.zshrc)'));
  }

  console.log();
  console.log(chalk.green('✓ 配置完成后使用 mg-cd <仓库名> 快速切换目录'));
  console.log();
}

function detectShell() {
  const shell = process.env.SHELL || '';
  if (shell.includes('zsh')) return 'zsh';
  if (shell.includes('bash')) return 'bash';
  if (process.platform === 'win32') return 'powershell';
  return 'bash';
}
