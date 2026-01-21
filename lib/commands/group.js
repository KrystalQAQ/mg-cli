const ConfigManager = require('../config');
const chalk = require('chalk');

/**
 * mg group - 分组管理
 * mg group list              列出所有分组
 * mg group add <name>        创建分组（预留，克隆时自动创建）
 * mg group set-default <name> 设置默认分组
 * mg group rename <old> <new> 重命名分组
 * mg group delete <name>     删除分组
 */
async function groupCmd(command, name, newName) {
  const actions = {
    'list': listGroups,
    'ls': listGroups,
    'add': addGroup,
    'create': addGroup,
    'set-default': setDefaultGroup,
    'default': setDefaultGroup,
    'rename': renameGroup,
    'mv': renameGroup,
    'delete': deleteGroup,
    'rm': deleteGroup,
    'remove': deleteGroup
  };

  const action = actions[command];

  if (!action) {
    return showUsage();
  }

  return action(name, newName);
}

/**
 * 列出所有分组
 */
function listGroups() {
  const groups = ConfigManager.getGroups();
  const defaultGroup = ConfigManager.getDefaultGroup();

  console.log(chalk.cyan('\n📁 分组列表\n'));

  if (groups.length === 0) {
    console.log(chalk.gray('  (没有分组)'));
    console.log(chalk.gray('  使用 mg clone <url> <group> 创建分组'));
  } else {
    groups.forEach(g => {
      const isDefault = g === defaultGroup;
      const repos = ConfigManager.getReposByGroup(g);
      const defaultLabel = isDefault ? chalk.gray(' (默认)') : '';
      const countLabel = chalk.gray(`[${repos.length}]`);

      console.log(`  ${chalk.cyan(g)}${countLabel}${defaultLabel}`);
    });
  }

  console.log();
  return 0;
}

/**
 * 添加分组（预留，克隆时自动创建）
 */
function addGroup(name) {
  console.log(chalk.gray('分组会在克隆时自动创建'));
  console.log(chalk.gray('用法: mg clone <url> <group>'));
  return 0;
}

/**
 * 设置默认分组
 */
function setDefaultGroup(name) {
  if (!name) {
    const current = ConfigManager.getDefaultGroup();
    console.log(chalk.cyan('当前默认分组:'), chalk.white(current));
    return 0;
  }

  ConfigManager.setDefaultGroup(name);
  console.log(chalk.green('✓ 默认分组已设置为:'), chalk.white(name));
  return 0;
}

/**
 * 重命名分组
 */
function renameGroup(oldName, newName) {
  if (!oldName || !newName) {
    console.log(chalk.red('✗ 请指定旧分组名和新分组名'));
    console.log(chalk.gray('用法: mg group rename <old> <new>'));
    return 1;
  }

  const groups = ConfigManager.getGroups();
  if (!groups.includes(oldName)) {
    console.log(chalk.red(`✗ 分组 [${oldName}] 不存在`));
    return 1;
  }

  const repos = ConfigManager.getRepos();
  let count = 0;

  repos.forEach(repo => {
    if (repo.group === oldName) {
      repo.group = newName;
      count++;
    }
  });

  // 更新所有仓库
  const config = require('../config').config || ConfigManager;
  // 需要通过 Conf 实例更新，这里需要重新导入
  const { default: Conf } = require('conf');
  const conf = new Conf({ projectName: 'mg-git-cli' });
  conf.set('repos', repos);

  // 如果重命名的是默认分组，也更新默认分组
  if (ConfigManager.getDefaultGroup() === oldName) {
    conf.set('defaultGroup', newName);
  }

  console.log(chalk.green('✓ 分组已重命名'));
  console.log(chalk.gray(`  ${oldName} -> ${newName}`));
  console.log(chalk.gray(`  影响了 ${count} 个仓库`));

  return 0;
}

/**
 * 删除分组
 */
function deleteGroup(name) {
  if (!name) {
    console.log(chalk.red('✗ 请指定要删除的分组名'));
    console.log(chalk.gray('用法: mg group delete <name>'));
    return 1;
  }

  const groups = ConfigManager.getGroups();
  if (!groups.includes(name)) {
    console.log(chalk.red(`✗ 分组 [${name}] 不存在`));
    return 1;
  }

  const repos = ConfigManager.getRepos();
  const filtered = repos.filter(r => r.group !== name);

  if (repos.length === filtered.length) {
    console.log(chalk.yellow('分组中没有仓库'));
  }

  const { default: Conf } = require('conf');
  const conf = new Conf({ projectName: 'mg-git-cli' });
  conf.set('repos', filtered);

  console.log(chalk.green('✓ 分组已删除'), chalk.white(name));

  return 0;
}

/**
 * 显示使用帮助
 */
function showUsage() {
  console.log(chalk.cyan('\n用法: mg group <command>\n'));
  console.log('命令:');
  console.log('  mg group list              列出所有分组');
  console.log('  mg group set-default <n>   设置默认分组');
  console.log('  mg group rename <old> <n>  重命名分组');
  console.log('  mg group delete <name>     删除分组');
  console.log();
  return 0;
}

module.exports = { groupCmd };
