const GitExecutor = require('../git-executor');
const ConfigManager = require('../config');
const chalk = require('chalk');
const fs = require('fs');

const git = new GitExecutor();

/**
 * mg status - 显示仓库状态
 */
async function status(options) {
  if (options.all) {
    // 显示所有仓库的状态
    return statusAllRepos();
  }

  const cwd = process.cwd();

  // 检查是否是 git 仓库
  const isRepo = await git.isGitRepo(cwd);
  if (!isRepo) {
    console.log(chalk.red('✗ 当前目录不是 git 仓库'));
    return 1;
  }

  return showRepoStatus(cwd);
}

/**
 * 显示单个仓库的状态
 */
async function showRepoStatus(cwd, repoName = '') {
  try {
    const info = await git.getRepoInfo(cwd);

    if (!info) {
      console.log(chalk.red('✗ 无法获取仓库信息'));
      return 1;
    }

    console.log();

    // 仓库名称
    if (repoName) {
      console.log(chalk.cyan(`📦 ${repoName}`));
    }

    // 当前分支
    console.log(`  当前分支: ${chalk.cyan(info.currentBranch)}`);

    // 远程分支
    if (info.remoteBranch) {
      console.log(`  远程分支: ${chalk.green(info.remoteBranch)}`);
    } else {
      console.log(`  远程分支: ${chalk.yellow('未设置上游分支')}`);
    }

    // 远程 URL
    if (info.remoteUrl) {
      console.log(`  远程仓库: ${chalk.gray(info.remoteUrl)}`);
    }

    // 更改状态
    if (info.hasChanges) {
      console.log(`  工作区: ${chalk.yellow('有未提交的更改')}`);
    } else {
      console.log(`  工作区: ${chalk.green('干净')}`);
    }

    // 显示详细的 git status
    const statusResult = await git.status(cwd);
    if (statusResult.stdout) {
      console.log();
      console.log(chalk.gray(statusResult.stdout));
    }

    console.log();

    return 0;
  } catch (error) {
    console.log(chalk.red(`✗ ${error.message}`));
    return 1;
  }
}

/**
 * 显示所有仓库的状态
 */
async function statusAllRepos() {
  const repos = ConfigManager.getRepos();

  if (repos.length === 0) {
    console.log(chalk.yellow('还没有添加任何仓库'));
    console.log(chalk.gray('使用 mg clone 克隆仓库后会自动添加'));
    return 0;
  }

  console.log(chalk.cyan('\n所有仓库状态:\n'));

  let hasError = false;

  for (const repo of repos) {
    const exists = fs.existsSync(repo.path);
    const icon = exists ? chalk.green('✓') : chalk.red('✗');

    console.log(`${icon} ${chalk.cyan(repo.name)} ${chalk.gray(`(${repo.path})`)}`);

    if (exists) {
      try {
        const info = await git.getRepoInfo(repo.path);

        if (info) {
          const branchColor = info.hasChanges ? chalk.yellow : chalk.green;
          console.log(`  ${branchColor(info.currentBranch)}`);

          if (info.hasChanges) {
            console.log(`  ${chalk.yellow('有未提交的更改')}`);
          }
        }
      } catch (error) {
        console.log(`  ${chalk.red('获取状态失败')}`);
        hasError = true;
      }
    } else {
      console.log(`  ${chalk.red('目录不存在')}`);
    }

    console.log();
  }

  return hasError ? 1 : 0;
}

module.exports = { status };
