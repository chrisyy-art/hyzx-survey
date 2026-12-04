# 自有服务器部署版本

沿用父目录的三份问卷、填写页和管理后台；填写、登录、数据库和静态文件全部由自有服务器提供，不依赖 ChatGPT、Cloudflare D1、外部字体或 CDN。

## 构建

将本目录放在问卷源码目录的 `selfhost/` 下，先安装父目录依赖，再运行：

```sh
BASE_PATH=/feedback node scripts/build.mjs
BASE_PATH=/feedback node scripts/test.mjs
```

若目录布局不同，通过 `SOURCE_DIR` 指定原问卷源码的绝对路径。构建产物 `dist/` 可独立运行，运行时仅需 Node.js 24+，无需安装 npm 包。

## 服务

当前生产入口：`https://dtresearchhub.cn/feedback/`。填写路由 `/s/web3`、`/s/minigames`、`/s/ai-hardware` 和后台 `/admin` 均位于此前缀下。

- 服务：`research-feedback.service`；监听 `127.0.0.1:3002`。
- 程序：`/opt/research-feedback/current`；独立 Node.js 位于 `/opt/research-feedback/runtime`。
- 运行配置：`/etc/research-feedback.env`，仅 root 可读取；密码仅存储 scrypt 摘要。
- SQLite 数据库：`/var/lib/research-feedback/feedback.sqlite`，由专用系统用户持有。
- Nginx 在原 HTTPS 站点加入 `deploy/nginx-feedback.conf` 中的路径，原网站和旧问卷服务保持运行。
- 每天北京时间约 03:30 由 `research-feedback-backup.timer` 在线备份到 `/var/lib/research-feedback/backups/`。这些备份仍在同一服务器，建议另行定期复制到其他存储。

后台使用独立管理员密码，Cookie 带 HttpOnly、SameSite=Strict 和 HTTPS Secure 标记；所有管理 API 校验会话，修改操作额外校验 Origin。登录限流、参数化 SQL、答卷校验、重复请求去重、CSV 公式转义、删除确认和暂停收集均保留。

## 设置或修改密码

通过云控制台终端执行，密码不会回显：

```sh
sudo /opt/research-feedback/runtime/bin/node /opt/research-feedback/current/password.mjs /etc/research-feedback.env
sudo systemctl restart research-feedback
```

修改密码会使之前的登录会话失效。不要把运行配置、数据库、备份、SSH 私钥或登录信息提交到 GitHub。

## 数据导入与备份

`import.mjs` 接受 `{responses: [...], settings: [...]}` JSON，兼容原 D1 字段，按答卷 ID 去重；导入前备份目标数据库。`backup.mjs` 使用 SQLite 在线备份接口，不直接复制运行中的 WAL 数据库文件。

## 回退

保留新服务数据后，从 `/etc/nginx/sites-available/daily-ai` 移除新增的 `research-feedback.conf` include，执行 `sudo nginx -t` 成功后再 reload。迁移前的配置副本位于 `/opt/research-feedback/nginx-daily-ai.before-feedback`。不要直接覆盖后续被其他人修改的 Nginx 配置。
