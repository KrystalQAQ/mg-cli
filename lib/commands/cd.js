const ConfigManager = require('../config');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * mg cd - 切换到仓库目录
 *
 * 注意：由于 Node.js 无法直接修改父 shell 的工作目录，
 * 这个命令会输出目标路径，配合 shell 函数使用。
 */
async function cd(name, options) {
  const repos = ConfigManager.getRepos();

  if (repos.length === 0) {
    console.log(chalk.yellow('还没有添加任何仓库'));
    console.log(chalk.gray('使用 mg clone 克隆仓库后会自动添加'));
    return 1;
  }

  // 没有指定名称，列出所有仓库
  if (!name) {
    return listRepos(options);
  }

  // 查找仓库
  const repo = ConfigManager.findRepo(name);

  if (!repo) {
    // 尝试按分组查找
    const reposInGroup = ConfigManager.getReposByGroup(name);
    if (reposInGroup.length > 0) {
      console.log(chalk.cyan(`\n分组 [${name}] 中的仓库:\n`));
      reposInGroup.forEach(r => {
        const exists = fs.existsSync(r.path);
        const status = exists ? chalk.green('✓') : chalk.red('✗');
        console.log(`  ${status} ${chalk.cyan(r.name)}`);
      });
      console.log();
      console.log(chalk.gray('使用 mg cd <仓库名> 切换到具体仓库'));
      return 1;
    }

    console.log(chalk.red(`✗ 未找到仓库: ${chalk.cyan(name)}`));
    console.log(chalk.gray('使用 mg cd 查看所有可用仓库'));
    return 1;
  }

  // 检查目录是否存在
  if (!fs.existsSync(repo.path)) {
    console.log(chalk.red(`✗ 仓库目录不存在: ${repo.path}`));
    return 1;
  }

  // 输出路径供 shell 函数使用
  console.log(repo.path);

  return 0;
}

/**
 * 列出所有仓库
 */
function listRepos(options) {
  const repos = ConfigManager.getRepos();

  if (options.group) {
    // 按分组显示
    const groups = ConfigManager.getGroups();

    console.log(chalk.cyan('\n📚 仓库列表 (按分组)\n'));

    for (const group of groups) {
      const reposInGroup = ConfigManager.getReposByGroup(group);
      const groupIcon = group === 'default' ? '📦' : '📁';

      console.log(`${groupIcon} ${chalk.cyan(group)} [${reposInGroup.length}]`);

      for (const repo of reposInGroup) {
        const exists = fs.existsSync(repo.path);
        const status = exists ? chalk.green('✓') : chalk.red('✗');
        console.log(`  ${status} ${chalk.white(repo.name)}`);
      }
      console.log();
    }
  } else {
    // 平铺显示
    console.log(chalk.cyan('\n📚 可用的仓库:\n'));

    repos.forEach((repo, index) => {
      const exists = fs.existsSync(repo.path);
      const status = exists ? chalk.green('✓') : chalk.red('✗');
      const groupLabel = repo.group ? `[${chalk.cyan(repo.group)}]` : '';

      console.log(`  ${status} ${chalk.cyan(repo.name)} ${groupLabel}`);

      if (!exists) {
        console.log(`    ${chalk.red('(目录不存在)')}`);
      }
      if (index < repos.length - 1) {
        console.log();
      }
    });
  }

  console.log();
  console.log(chalk.gray('用法: mg cd <仓库名>'));
  console.log(chalk.gray('      mg cd -g 按分组显示'));
  console.log();

  return 0;
}

/**
 * 生成 shell 配置脚本
 */
function generateShellScript() {
  const homeDir = os.homedir();
  const scriptPath = path.join(homeDir, '.mg-cd-helper.sh');

  const script = `# mg cd helper function
# Add this to your ~/.bashrc or ~/.zshrc

mgcd() {
  local dest
  dest=\$(mg cd "\$1" 2>/dev/null)
  if [ -n "\$dest" ] && [ -d "\$dest" ]; then
    cd "\$dest"
  fi
}

# Optional: Alias to mgcd
alias mg-cd=mgcd

# List all repos
mg-ls() {
  mg cd
}

# List repos by group
mg-ls-group() {
  mg cd -g
}
`;

  return { script, scriptPath };
}

module.exports = { cd, generateShellScript };
