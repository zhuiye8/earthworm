# 🚀 Windows Server 2022 部署（容器化方案）

> 目标：在仅支持 Docker Toolbox 的老旧 Windows 云服务器上，以 Docker Compose 一键启动 Earthworm（API + Client + Postgres + Redis + Logto）。

---

## 1. 准备工作

| 环境 | 说明 |
| --- | --- |
| 操作系统 | Windows Server 2022（或 Win10/11） |
| Docker | 推荐 Docker Toolbox；若 CPU 支持虚拟化，可使用 Docker Desktop |
| Git / 压缩工具 | 用于将当前仓库内容复制到服务器 |
| PowerShell / CMD | 以管理员身份运行，便于开启防火墙与端口映射 |

> Docker Toolbox 会在 VirtualBox 中运行一个 Linux VM，默认 IP `192.168.99.100`。所有容器的端口都会映射到该 IP 上。

---

## 2. 本地配置（一次性）

1. **复制示例环境变量**
   ```powershell
   copy docker.env.example docker.env
   ```
   修改 `docker.env` 中的：
   - `SECRET`、`LOGTO_CLIENT_*`、`YOUDAO_*`
   - 如需公网访问，更新 `LOGTO_PUBLIC_ENDPOINT`、`BACKEND_ENDPOINT` 等。

2. **同步仓库到服务器**
   - 方案 A：Git 拉取 → `git clone https://...`
   - 方案 B：本地压缩整个仓库，上传到服务器后解压。

---

## 3. 构建与启动

所有命令均在服务器上的仓库根目录执行，建议使用 PowerShell（管理员）。

### 3.1 构建镜像
```powershell
docker compose build api client
```
- `Dockerfile.api`：安装 pnpm → 构建 NestJS → 打包生成最小运行镜像。
- `Dockerfile.client`：安装依赖 → 构建 Nuxt3 静态站点 → 拷贝到 Nginx。

> 首次构建耗时较长，受网络与 CPU 影响。成功后镜像会缓存在 Docker Toolbox VM 中。

### 3.2 启动基础服务
```powershell
docker compose up -d db redis logtoPostgres logto
```
- PostgreSQL、Redis、Logto 会各自使用独立的 named volume，兼容 VirtualBox。

### 3.3 初始化业务数据库
```powershell
docker compose run --rm db-migrate
```
- 该服务基于 `Dockerfile.api` 的 `builder` 阶段运行 `pnpm db:init`，会自动执行 Drizzle 迁移并导入课程数据。
- 如需重新初始化，可重复执行该命令（注意会覆盖现有数据）。

### 3.4 启动 API 与前端
```powershell
docker compose up -d api client
```
- `api` 会监听容器内 `3001`，并通过 `docker.env` 中的环境变量连接 `db`、`redis`、`logto`。
- `client` 使用 Nginx 暴露在容器端口 `80`，Compose 将其映射到主机端口 `3000`（可在 `docker.env` 调整）。

> **一键方式**：`docker compose up -d` 会同时处理所有服务，等同于依次启动。

---

## 4. 访问与验证

| 服务 | 宿主机端口 | 备注 |
| ---- | ---------- | ---- |
| Web 客户端 | `http://<主机IP>:3000` | Nginx 静态站点 |
| 后端 API | `http://<主机IP>:3001` | NestJS + PM2-free |
| Swagger | `http://<主机IP>:3001/swagger` | 文档 |
| Logto | `http://<主机IP>:3010` | 认证门户 |
| Logto Admin | `http://<主机IP>:3011` | 管理后台 |
| Postgres | `5433` | 仅调试用途 |
| Redis | `6381` | 仅调试用途 |

- Docker Toolbox 用户：主机 IP 一般为 `192.168.99.100`，请运行 `docker-machine ip` 确认。
- 若需要公网访问，请在云厂商安全组或 Windows 防火墙开放对应端口。

---

## 5. 日常运维命令

```powershell
# 查看容器状态
docker compose ps

# 查看日志
docker compose logs api
docker compose logs client

# 实时日志
docker compose logs -f api

# 重启单个服务
docker compose restart api

# 停止 / 启动整套服务
docker compose down
docker compose up -d
```

### 重新运行数据库迁移
```powershell
docker compose run --rm db-migrate
```

### 清理旧的构建缓存
```powershell
docker compose down -v
docker system prune -a
```

---

## 6. 更新部署

1. 在开发机合并新代码，确保 `pnpm test`、`pnpm build:server`、`pnpm build:client` 均通过。
2. 将仓库最新版本（及 `docker.env`）同步到服务器。
3. 重新构建镜像：
   ```powershell
   docker compose build api client
   ```
4. 无需停机的重启方式：
   ```powershell
   docker compose up -d api client
   ```
5. 若涉及数据库 Schema 变化，记得再次执行 `docker compose run --rm db-migrate`。

---

## 7. 常见问题

| 问题 | 处理建议 |
| --- | --- |
| `ERR_PNPM_OUTDATED_LOCKFILE` | 现已通过 Docker 构建阶段解决，服务器不再需要 pnpm |
| Docker Toolbox 端口无法访问 | 确认 `docker-machine ip`，在安全组或 Windows 防火墙添加对应端口 |
| 构建阶段网络超时 | 可在构建前运行 `npm config set registry https://registry.npmmirror.com`，或准备离线镜像 |
| Logto 启动较慢 | 默认入口会先执行 `npm run cli db seed`，首次启动需要 20~30 秒，耐心等待即可 |
| 需要进入容器调试 | `docker compose exec api sh` / `docker compose exec db psql -U postgres` |

---

## 8. 与旧方案的差异

| 旧方案（拷贝 node_modules） | 新方案（Docker） |
| --- | --- |
| 需要在服务器安装 Node/pnpm/PM2 | 仅需 Docker（Toolbox 可兼容） |
| 每次复制大量文件，易受路径/符号链接影响 | 构建镜像一次，多次运行；路径稳定 |
| 使用 PM2 + 本地脚本，易产生锁文件问题 | `docker compose up -d` 一条命令完成，日志统一 |
| 容器不可复现（手工安装） | 镜像可在任何机器复用，可推送到私有 Registry |

---

## 9. 后续计划（可选改进）

- 接入 CI（GitHub Actions）自动构建并推送镜像，服务器只需 `docker compose pull && docker compose up -d`。
- 为 `api` 加入健康探针 / 自动迁移脚本。
- 使用 Traefik 或 Nginx 做统一域名与 HTTPS 终结。

---

如需进一步支持（镜像仓库、CI、自动备份等），请随时反馈。祝部署顺利！ 💪
