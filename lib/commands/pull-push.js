const GitExecutor = require('../git-executor');
const chalk = require('chalk');
const ora = require('ora');

const git = new GitExecutor();

/**
 * mg pull - 从远程仓库拉取代码
 */
async function pull(options) {
  const cwd = process.cwd();

  // 检查是否是 git 仓库
  const isRepo = await git.isGitRepo(cwd);
  if (!isRepo) {
    console.log(chalk.red('✗ 当前目录不是 git 仓库'));
    return 1;
  }

  const spinner = ora('正在从远程仓库拉取代码...').start();

  try {
    // 获取当前分支
    const branch = await git.getCurrentBranch(cwd);
    spinner.text = `正在拉取 ${chalk.cyan(branch)} 分支...`;

    const result = await git.pull(cwd, options.remote || 'origin');

    if (result.code !== 0) {
      spinner.fail(chalk.red('拉取失败'));
      console.log(chalk.red(result.stderr));
      return 1;
    }

    spinner.succeed(chalk.green('拉取成功'));

    if (result.stdout) {
      console.log(result.stdout);
    }

    return 0;
  } catch (error) {
    spinner.fail(chalk.red('拉取失败'));
    console.log(chalk.red(error.message));
    return 1;
  }
}

/**
 * mg push - 推送代码到远程仓库
 */
async function push(options) {
  const cwd = process.cwd();

  // 检查是否是 git 仓库
  const isRepo = await git.isGitRepo(cwd);
  if (!isRepo) {
    console.log(chalk.red('✗ 当前目录不是 git 仓库'));
    return 1;
  }

  const spinner = ora('正在推送代码到远程仓库...').start();

  try {
    // 获取当前分支
    const branch = await git.getCurrentBranch(cwd);
    spinner.text = `正在推送 ${chalk.cyan(branch)} 分支...`;

    // 检查是否设置了上游分支
    const remoteBranch = await git.getRemoteBranch(cwd);
    const setUpstream = !remoteBranch && !options.noSetUpstream;

    const result = await git.push(cwd, options.remote || 'origin', branch, {
      setUpstream,
      force: options.force
    });

    if (result.code !== 0) {
      spinner.fail(chalk.red('推送失败'));
      console.log(chalk.red(result.stderr));
      return 1;
    }

    spinner.succeed(chalk.green('推送成功'));

    if (result.stdout) {
      console.log(result.stdout);
    }

    return 0;
  } catch (error) {
    spinner.fail(chalk.red('推送失败'));
    console.log(chalk.red(error.message));
    return 1;
  }
}

module.exports = { pull, push };
