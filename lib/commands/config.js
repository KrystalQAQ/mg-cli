const ConfigManager = require('../config');
const chalk = require('chalk');
const path = require('path');

/**
 * mg config - 管理配置
 */
async function config(key, value) {
  const action = key;

  switch (action) {
    case 'get':
      return showConfig(value);
    case 'set':
      return setConfig(value);
    case 'list':
    case 'ls':
      return listConfig();
    case 'path':
      return showConfigPath();
    case 'reset':
      return resetConfig();
    default:
      return showUsage();
  }
}

/**
 * 显示配置值
 */
function showConfig(key) {
  if (!key) {
    return listConfig();
  }

  switch (key) {
    case 'proxy':
    case 'http-proxy':
      const proxy = ConfigManager.getProxy();
      console.log(chalk.cyan('HTTP_PROXY:'), chalk.gray(proxy.http));
      console.log(chalk.cyan('HTTPS_PROXY:'), chalk.gray(proxy.https));
      break;
    case 'root-path':
    case 'repos-path':
      const rootPath = ConfigManager.getRootPath();
      console.log(chalk.cyan('根目录:'), chalk.gray(rootPath || chalk.yellow('(未设置)')));
      break;
    case 'default-group':
      const defaultGroup = ConfigManager.getDefaultGroup();
      console.log(chalk.cyan('默认分组:'), chalk.gray(defaultGroup));
      break;
    case 'repos':
      const repos = ConfigManager.getRepos();
      console.log(chalk.cyan('\n已添加的仓库:\n'));
      if (repos.length === 0) {
        console.log(chalk.gray('  (无)'));
      } else {
        repos.forEach(repo => {
          const groupLabel = repo.group ? `[${chalk.cyan(repo.group)}]` : '';
          console.log(`  ${chalk.cyan(repo.name)} ${groupLabel} ${chalk.gray(`(${repo.path})`)}`);
        });
      }
      console.log();
      break;
    default:
      console.log(chalk.red(`✗ 未知的配置项: ${key}`));
      return 1;
  }

  return 0;
}

/**
 * 设置配置值
 */
function setConfig(setting) {
  if (!setting) {
    console.log(chalk.red('✗ 请指定要设置的配置项'));
    console.log(chalk.gray('用法: mg config set <key>=<value>'));
    return 1;
  }

  const [key, ...valueParts] = setting.split('=');
  const value = valueParts.join('=');

  switch (key) {
    case 'http-proxy':
      const currentProxy = ConfigManager.getProxy();
      ConfigManager.setProxy(value, currentProxy.https);
      console.log(chalk.green('✓ HTTP_PROXY 已设置:'), chalk.gray(value));
      break;
    case 'https-proxy':
      const currentProxy2 = ConfigManager.getProxy();
      ConfigManager.setProxy(currentProxy2.http, value);
      console.log(chalk.green('✓ HTTPS_PROXY 已设置:'), chalk.gray(value));
      break;
    case 'proxy':
      ConfigManager.setProxy(value, value);
      console.log(chalk.green('✓ 代理已设置:'), chalk.gray(value));
      break;
    case 'root-path':
    case 'repos-path':
      ConfigManager.setRootPath(value);
      console.log(chalk.green('✓ 根目录已设置:'), chalk.gray(value));
      break;
    case 'default-group':
      ConfigManager.setDefaultGroup(value);
      console.log(chalk.green('✓ 默认分组已设置:'), chalk.gray(value));
      break;
    default:
      console.log(chalk.red(`✗ 未知的配置项: ${key}`));
      console.log(chalk.gray('支持的配置项: proxy, http-proxy, https-proxy, root-path, default-group'));
      return 1;
  }

  return 0;
}

/**
 * 列出所有配置
 */
function listConfig() {
  const proxy = ConfigManager.getProxy();
  const rootPath = ConfigManager.getRootPath();
  const defaultGroup = ConfigManager.getDefaultGroup();
  const repos = ConfigManager.getRepos();
  const groups = ConfigManager.getGroups();

  console.log(chalk.cyan('\n当前配置:\n'));
  console.log(`  ${chalk.gray('代理设置:')}`);
  console.log(`    HTTP_PROXY:   ${chalk.cyan(proxy.http)}`);
  console.log(`    HTTPS_PROXY:  ${chalk.cyan(proxy.https)}`);
  console.log(`  ${chalk.gray('仓库设置:')}`);
  console.log(`    根目录:       ${chalk.cyan(rootPath || chalk.yellow('(未设置)'))}`);
  console.log(`    默认分组:     ${chalk.cyan(defaultGroup)}`);
  console.log(`  ${chalk.gray('统计:')}`);
  console.log(`    仓库总数:    ${chalk.cyan(String(repos.length))}`);
  console.log(`    分组数量:    ${chalk.cyan(String(groups.length))}`);
  console.log();

  return 0;
}

/**
 * 显示配置文件路径
 */
function showConfigPath() {
  const configPath = ConfigManager.getConfigPath();
  console.log(chalk.cyan('配置文件路径:'));
  console.log(chalk.gray(configPath));
  return 0;
}

/**
 * 重置配置
 */
function resetConfig() {
  ConfigManager.clear();
  console.log(chalk.green('✓ 配置已重置'));
  return 0;
}

/**
 * 显示使用帮助
 */
function showUsage() {
  console.log(chalk.cyan('\n用法: mg config <command>\n'));
  console.log('命令:');
  console.log('  mg config list              显示所有配置');
  console.log('  mg config get <key>         显示指定配置');
  console.log('  mg config set <key>=<val>   设置配置值');
  console.log('  mg config path              显示配置文件路径');
  console.log('  mg config reset             重置所有配置');
  console.log();
  console.log('配置项:');
  console.log('  proxy           HTTP 和 HTTPS 代理地址');
  console.log('  http-proxy      HTTP 代理地址');
  console.log('  https-proxy     HTTPS 代理地址');
  console.log('  root-path       仓库根目录');
  console.log('  default-group   默认分组');
  console.log();
  return 0;
}

module.exports = { config };
