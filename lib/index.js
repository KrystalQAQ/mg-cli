/**
 * mg-git-cli
 * 一个带代理支持的 Git 命令行工具
 */

const ConfigManager = require('./config');
const GitExecutor = require('./git-executor');

module.exports = {
  ConfigManager,
  GitExecutor
};
