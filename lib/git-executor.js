const { spawn } = require('child_process');
const path = require('path');
const ConfigManager = require('./config');

class GitExecutor {
  constructor() {
    this.proxy = ConfigManager.getProxy();
  }

  /**
   * 执行 git 命令
   * @param {string[]} args - git 命令参数
   * @param {Object} options - 执行选项 { cwd, env, showOutput }
   * @returns {Promise<{code: number, stdout: string, stderr: string}>}
   */
  async exec(args, options = {}) {
    const cwd = options.cwd || process.cwd();
    const env = this._getEnvWithProxy(options.env);
    const showOutput = options.showOutput || false;

    return new Promise((resolve, reject) => {
      const git = spawn('git', args, {
        cwd,
        env,
        shell: false,
        stdio: showOutput ? ['ignore', 'inherit', 'inherit'] : ['ignore', 'pipe', 'pipe']
      });

      if (showOutput) {
        git.on('close', (code) => {
          resolve({ code, stdout: '', stderr: '' });
        });
      } else {
        let stdout = '';
        let stderr = '';

        git.stdout.on('data', (data) => {
          stdout += data.toString();
        });

        git.stderr.on('data', (data) => {
          stderr += data.toString();
        });

        git.on('close', (code) => {
          resolve({
            code,
            stdout: stdout.trim(),
            stderr: stderr.trim()
          });
        });
      }

      git.on('error', (err) => {
        reject(err);
      });
    });
  }

  /**
   * 获取带有代理的环境变量
   */
  _getEnvWithProxy(extraEnv = {}) {
    const env = { ...process.env, ...extraEnv };

    if (this.proxy && this.proxy.http) {
      env.HTTP_PROXY = this.proxy.http;
      env.http_proxy = this.proxy.http;
    }

    if (this.proxy && this.proxy.https) {
      env.HTTPS_PROXY = this.proxy.https;
      env.https_proxy = this.proxy.https;
    }

    return env;
  }

  /**
   * 获取当前分支名
   */
  async getCurrentBranch(cwd) {
    const result = await this.exec(['rev-parse', '--abbrev-ref', 'HEAD'], { cwd });
    if (result.code !== 0) {
      throw new Error(result.stderr);
    }
    return result.stdout;
  }

  /**
   * 获取远程分支名
   */
  async getRemoteBranch(cwd) {
    const branch = await this.getCurrentBranch(cwd);
    const result = await this.exec(['rev-parse', '--abbrev-ref', `${branch}@{u}`], { cwd });

    if (result.code !== 0) {
      return null; // 没有设置上游分支
    }

    return result.stdout;
  }

  /**
   * 检查是否有未提交的更改
   */
  async hasChanges(cwd) {
    const result = await this.exec(['status', '--porcelain'], { cwd });
    return result.stdout.length > 0;
  }

  /**
   * 检查是否是 git 仓库
   */
  async isGitRepo(cwd) {
    const result = await this.exec(['rev-parse', '--is-inside-work-tree'], { cwd });
    return result.stdout === 'true';
  }

  /**
   * pull 操作
   */
  async pull(cwd, remote = 'origin', branch = null) {
    const args = ['pull', remote];
    if (branch) {
      args.push(branch);
    }
    return this.exec(args, { cwd, showOutput: true });
  }

  /**
   * push 操作
   */
  async push(cwd, remote = 'origin', branch = null, options = {}) {
    const args = ['push', remote];
    if (branch) {
      args.push(branch);
    }
    if (options.setUpstream) {
      args.splice(1, 0, '-u');
    }
    if (options.force) {
      args.push('--force');
    }
    return this.exec(args, { cwd, showOutput: true });
  }

  /**
   * clone 操作
   */
  async clone(url, targetDir, options = {}) {
    const args = ['clone'];
    if (options.depth) {
      args.push(`--depth=${options.depth}`);
    }
    if (options.branch) {
      args.push('--branch', options.branch);
    }
    args.push(url);
    if (targetDir) {
      args.push(targetDir);
    }
    // clone 不需要在特定目录执行
    return this.exec(args, { cwd: process.cwd() });
  }

  /**
   * fetch 操作
   */
  async fetch(cwd, remote = 'origin') {
    return this.exec(['fetch', remote], { cwd });
  }

  /**
   * status 操作
   */
  async status(cwd) {
    return this.exec(['status', '-sb'], { cwd });
  }

  /**
   * 获取仓库信息
   */
  async getRepoInfo(cwd) {
    const isRepo = await this.isGitRepo(cwd);
    if (!isRepo) {
      return null;
    }

    const currentBranch = await this.getCurrentBranch(cwd);
    const remoteBranch = await this.getRemoteBranch(cwd);
    const hasChanges = await this.hasChanges(cwd);

    // 获取远程 URL
    const remoteUrlResult = await this.exec(['remote', 'get-url', 'origin'], { cwd });
    const remoteUrl = remoteUrlResult.code === 0 ? remoteUrlResult.stdout : null;

    return {
      currentBranch,
      remoteBranch,
      hasChanges,
      remoteUrl,
      path: cwd
    };
  }
}

module.exports = GitExecutor;
