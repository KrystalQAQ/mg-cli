const GitExecutor = require('../git-executor');
const ConfigManager = require('../config');
const chalk = require('chalk');
const ora = require('ora');
const path = require('path');
const fs = require('fs');

const git = new GitExecutor();

/**
 * 从 URL 中提取仓库名称
 */
function extractRepoName(url) {
  const match = url.match(/\/([^\/]+?)(\.git)?$/);
  return match ? match[1] : null;
}

/**
 * 确保目录存在
 */
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * mg clone - 克隆远程仓库
 * mg clone <url> [group]
 * mg clone <url> -g <group>
 * mg clone <url> -d <path>
 */
async function clone(url, group, options) {
  if (!url) {
    console.log(chalk.red('✗ 请提供仓库 URL'));
    console.log(chalk.gray('用法: mg clone <url> [group]'));
    console.log(chalk.gray('      mg clone <url> -g <group>'));
    return 1;
  }

  // 处理参数，group 可能是 options（当只传 url 时）
  if (typeof group === 'object') {
    options = group;
    group = options.group || null;
  }

  const rootPath = ConfigManager.getRootPath();

  if (!rootPath && !options.dir) {
    console.log(chalk.yellow('⚠ 未设置根目录，将克隆到当前目录'));
    console.log(chalk.gray('建议使用: mg config set root-path=D:/workspace'));
    console.log();
  }

  // 确定分组
  const targetGroup = group || ConfigManager.getDefaultGroup();

  // 确定目标目录
  let targetDir = options.dir;
  const repoName = extractRepoName(url) || 'repo';

  if (!targetDir && rootPath) {
    // 按分组组织目录: rootPath/group/repoName
    targetDir = path.join(rootPath, targetGroup, repoName);
  } else if (!targetDir) {
    targetDir = path.join(process.cwd(), repoName);
  }

  // 确保父目录存在
  const parentDir = path.dirname(targetDir);
  ensureDir(parentDir);

  const spinner = ora(`正在克隆 ${chalk.cyan(repoName)} 到 [${chalk.cyan(targetGroup)}]...`).start();

  try {
    const cloneOptions = {};
    if (options.depth) {
      cloneOptions.depth = options.depth;
    }
    if (options.branch) {
      cloneOptions.branch = options.branch;
    }

    const result = await git.clone(url, targetDir, cloneOptions);

    if (result.code !== 0) {
      spinner.fail(chalk.red('克隆失败'));
      console.log(chalk.red(result.stderr));
      return 1;
    }

    spinner.succeed(chalk.green('克隆成功'));

    // 添加到仓库列表
    const clonedPath = path.resolve(targetDir);
    ConfigManager.addRepo({
      name: repoName,
      path: clonedPath,
      url,
      group: targetGroup
    });

    console.log(chalk.gray(`  分组: ${chalk.cyan(targetGroup)}`));
    console.log(chalk.gray(`  路径: ${chalk.cyan(targetDir)}`));
    console.log(chalk.gray(`\n使用 ${chalk.cyan('mg cd ' + repoName)} 切换到此仓库`));

    return 0;
  } catch (error) {
    spinner.fail(chalk.red('克隆失败'));
    console.log(chalk.red(error.message));
    return 1;
  }
}

module.exports = { clone };
