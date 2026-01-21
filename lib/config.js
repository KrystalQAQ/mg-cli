const { default: Conf } = require('conf');

const config = new Conf({
  projectName: 'mg-git-cli',
  projectVersion: '1.0.0',
  defaults: {
    proxy: {
      http: 'http://127.0.0.1:7897',
      https: 'http://127.0.0.1:7897'
    },
    rootPath: '',           // 根目录
    defaultGroup: 'default', // 默认分组
    repos: []               // 仓库列表 { name, path, url, group }
  }
});

class ConfigManager {
  /**
   * 获取代理配置
   */
  static getProxy() {
    return config.get('proxy');
  }

  /**
   * 设置代理配置
   * @param {string} http - HTTP代理地址
   * @param {string} https - HTTPS代理地址
   */
  static setProxy(http, https) {
    config.set('proxy', { http, https });
  }

  /**
   * 获取仓库根目录
   */
  static getRootPath() {
    return config.get('rootPath');
  }

  /**
   * 设置仓库根目录
   * @param {string} path - 根目录路径
   */
  static setRootPath(path) {
    config.set('rootPath', path);
  }

  /**
   * 获取默认分组
   */
  static getDefaultGroup() {
    return config.get('defaultGroup') || 'default';
  }

  /**
   * 设置默认分组
   * @param {string} group - 分组名称
   */
  static setDefaultGroup(group) {
    config.set('defaultGroup', group);
  }

  /**
   * 添加仓库到列表
   * @param {Object} repo - 仓库对象 { name, path, url, group }
   */
  static addRepo(repo) {
    const repos = config.get('repos') || [];
    const existingIndex = repos.findIndex(r => r.path === repo.path || r.name === repo.name);

    if (existingIndex >= 0) {
      repos[existingIndex] = repo;
    } else {
      repos.push(repo);
    }

    config.set('repos', repos);
  }

  /**
   * 获取所有仓库列表
   */
  static getRepos() {
    return config.get('repos') || [];
  }

  /**
   * 根据分组获取仓库列表
   * @param {string} group - 分组名称
   */
  static getReposByGroup(group) {
    const repos = config.get('repos') || [];
    return repos.filter(r => r.group === group);
  }

  /**
   * 获取所有分组
   */
  static getGroups() {
    const repos = config.get('repos') || [];
    const groups = new Set();
    repos.forEach(r => {
      if (r.group) groups.add(r.group);
    });
    return Array.from(groups).sort();
  }

  /**
   * 根据名称查找仓库
   * @param {string} name - 仓库名称
   */
  static findRepo(name) {
    const repos = config.get('repos') || [];
    return repos.find(r => r.name === name || r.alias === name);
  }

  /**
   * 在指定分组中查找仓库
   * @param {string} name - 仓库名称
   * @param {string} group - 分组名称
   */
  static findRepoInGroup(name, group) {
    const repos = config.get('repos') || [];
    return repos.find(r => r.name === name && r.group === group);
  }

  /**
   * 删除仓库
   * @param {string} name - 仓库名称
   */
  static removeRepo(name) {
    const repos = config.get('repos') || [];
    const filtered = repos.filter(r => r.name !== name && r.alias !== name);
    config.set('repos', filtered);
  }

  /**
   * 清除所有配置
   */
  static clear() {
    config.clear();
  }

  /**
   * 获取所有配置
   */
  static getAll() {
    return config.path;
  }

  /**
   * 获取配置文件路径
   */
  static getConfigPath() {
    return config.path;
  }

  // ========== 兼容旧方法 ==========
  /**
   * @deprecated 使用 getRootPath 替代
   */
  static getReposPath() {
    return this.getRootPath();
  }

  /**
   * @deprecated 使用 setRootPath 替代
   */
  static setReposPath(path) {
    return this.setRootPath(path);
  }
}

module.exports = ConfigManager;
