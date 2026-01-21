const ConfigManager = require('../config');
const GitExecutor = require('../git-executor');
const chalk = require('chalk');
const fs = require('fs');

const git = new GitExecutor();

/**
 * mg list - 列出仓库
 * mg list           列出所有仓库
 * mg list <group>   列出指定分组仓库
 * mg list -g        按分组显示
 */
async function list(group, options) {
  // 处理参数
  if (typeof group === 'object') {
    options = group;
    group = null;
  }

  const repos = ConfigManager.getRepos();

  if (repos.length === 0) {
    console.log(chalk.yellow('还没有添加任何仓库'));
    console.log(chalk.gray('使用 mg clone 克隆仓库后会自动添加'));
    return 0;
  }

  // 按分组显示
  if (options.group) {
    return listByGroups();
  }

  // 指定分组显示
  if (group) {
    return listByGroup(group);
  }

  // 列出所有仓库
  return listAll(options);
}

/**
 * 按分组显示所有仓库
 */
async function listByGroups() {
  const groups = ConfigManager.getGroups();
  const rootPath = ConfigManager.getRootPath();

  if (groups.length === 0) {
    console.log(chalk.yellow('还没有创建任何分组'));
    console.log(chalk.gray('使用 mg clone <url> <group> 创建分组并克隆仓库'));
    return 0;
  }

  console.log(chalk.cyan('\n📚 仓库列表 (按分组)\n'));

  if (rootPath) {
    console.log(chalk.gray(`根目录: ${rootPath}\n`));
  }

  for (const group of groups) {
    const repos = ConfigManager.getReposByGroup(group);
    const groupIcon = group === 'default' ? '📦' : '📁';

    console.log(`${groupIcon} ${chalk.cyan(group)} [${repos.length}]`);

    for (const repo of repos) {
      const exists = fs.existsSync(repo.path);
      const status = exists ? chalk.green('✓') : chalk.red('✗');

      console.log(`  ${status} ${chalk.white(repo.name)}`);
      if (!exists) {
        console.log(`    ${chalk.red('(目录不存在)')} ${chalk.gray(repo.path)}`);
      }
    }
    console.log();
  }

  return 0;
}

/**
 * 列出指定分组的仓库
 */
async function listByGroup(group) {
  const repos = ConfigManager.getReposByGroup(group);

  if (repos.length === 0) {
    console.log(chalk.yellow(`分组 [${group}] 中没有仓库`));
    return 0;
  }

  console.log(chalk.cyan(`\n📁 分组 [${group}] [${repos.length}]\n`));

  for (const repo of repos) {
    const exists = fs.existsSync(repo.path);
    const status = exists ? chalk.green('✓') : chalk.red('✗');

    console.log(`${status} ${chalk.white(repo.name)}`);

    if (exists) {
      try {
        const info = await git.getRepoInfo(repo.path);
        if (info) {
          const branchColor = info.hasChanges ? chalk.yellow : chalk.green;
          console.log(`   ${chalk.gray('分支:')} ${branchColor(info.currentBranch)}`);
          if (info.hasChanges) {
            console.log(`   ${chalk.yellow('有未提交的更改')}`);
          }
        }
      } catch (e) {
        // ignore
      }
    } else {
      console.log(`   ${chalk.red('(目录不存在)')}`);
      console.log(`   ${chalk.gray(repo.path)}`);
    }
    console.log();
  }

  return 0;
}

/**
 * 列出所有仓库（平铺）
 */
async function listAll(options) {
  const repos = ConfigManager.getRepos();
  const rootPath = ConfigManager.getRootPath();

  console.log(chalk.cyan('\n📚 所有仓库\n'));

  if (rootPath) {
    console.log(chalk.gray(`根目录: ${rootPath}\n`));
  }

  for (const repo of repos) {
    const exists = fs.existsSync(repo.path);
    const status = exists ? chalk.green('✓') : chalk.red('✗');
    const groupLabel = repo.group ? `[${chalk.cyan(repo.group)}]` : '';

    console.log(`${status} ${chalk.white(repo.name)} ${groupLabel}`);

    if (exists) {
      if (options.verbose || options.v) {
        try {
          const info = await git.getRepoInfo(repo.path);
          if (info) {
            const branchColor = info.hasChanges ? chalk.yellow : chalk.green;
            console.log(`   ${chalk.gray('分支:')} ${branchColor(info.currentBranch)}`);
            if (info.hasChanges) {
              console.log(`   ${chalk.yellow('有未提交的更改')}`);
            }
          }
        } catch (e) {
          // ignore
        }
      }
    } else {
      console.log(`   ${chalk.red('(目录不存在)')}`);
    }
  }

  console.log();
  console.log(chalk.gray(`总计: ${repos.length} 个仓库`));
  console.log(chalk.gray('使用 -v 查看详细信息'));
  console.log(chalk.gray('使用 -g 按分组显示'));
  console.log();

  return 0;
}

module.exports = { list };
