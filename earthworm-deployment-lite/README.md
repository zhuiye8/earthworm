# Earthworm Deployment (No Bundled node_modules)

## 1. Local packaging
1. Install Node.js >= 20.12.2 and pnpm 9.
2. From the repo root run:
   `powershell
   .\pack-for-server-lite.ps1
   `
3. Zip the **earthworm-deployment-lite** folder and copy it to the Windows server.

## 2. Server prerequisites
1. Install Node.js >= 20.12.2.
2. Install pnpm (
pm install -g pnpm or corepack enable pnpm@9).
3. Install Docker Toolbox (for legacy CPUs) and ensure the default VM is running.
4. First-time system prep:
   `powershell
   .\configure-firewall.ps1
   npm install -g pm2
   npm install -g pm2-windows-startup
   pm2-startup install
   `

## 3. First deployment flow
1. Run install-deps.bat inside the deployment directory to recreate node_modules from the lockfile and rebuild the shared schema.
2. Execute start-server.bat and choose **Y** when asked to initialize the database.
3. Start the frontend in another terminal:
   `cmd
   cd client
   start-frontend.bat
   `
4. Visit:
   - Frontend: http://
   - Backend:  http://
   - Swagger:  http:///swagger

## 4. Subsequent starts
- Run start-server.bat and answer **N** to skip DB init.
- Restart the frontend via client\start-frontend.bat when needed.

## 5. Manual database initialization (optional)
`cmd
docker-compose up -d
timeout /t 10
init-database.bat
start-server.bat   (choose N)
`

## 6. Useful commands
### PM2
`cmd
pm2 list
pm2 logs earthworm_api
pm2 restart earthworm_api
pm2 stop earthworm_api
`

### Docker
`cmd
docker-compose ps
docker-compose logs
docker-compose stop
`

## 7. Dependency notes
- This package omits 
ode_modules; always run install-deps.bat (or pnpm install --frozen-lockfile && pnpm schema:build) on the server after copying the files.
- For offline servers run pnpm fetch locally, copy the generated .pnpm-store, set PNPM_STORE_PATH, then execute pnpm install --offline.
