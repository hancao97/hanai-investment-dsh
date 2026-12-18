import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type {} from '@deepseek-ai/dsh-agent-default-model'
import type {} from '@deepseek-ai/dsh-client-connection'
import type {} from '@deepseek-ai/dsh-host-webserver'
import type { SessionEvent } from '@deepseek-ai/dsh-session'
import manifest from '../../../package.json' with { type: 'json' }
import { HanaiDatabase } from '../../domain/src/database.ts'
import { resolveHanaiPaths, ensureHanaiLayout } from '../../domain/src/paths.ts'
import { ReportStore } from '../../domain/src/reports.ts'
import { ExpertChatStore } from '../../domain/src/expert-chats.ts'
import { MarketDataService } from '../../domain/src/providers/index.ts'
import {
  resolveMasterAssetsRoot,
  validateMasterAssets,
} from '../../masters/src/index.ts'
import { DshSessionGateway } from './dsh-session.ts'
import { createHanaiRpcHandler } from './rpc.ts'
import { HanaiService } from './service.ts'

export const name = 'hanai-investment-dsh'
export const inject = ['connection', 'webServer', 'sessionController', 'workspaceController', 'sessions', 'agentDefaultModel', 'llm']
export const VERSION = manifest.version

export interface Config {
  dataRoot?: string
  requestTimeoutMs?: number
  reportMinChars?: number
}

export const Config: z<Config> = z.object({
  dataRoot: z.string(),
  requestTimeoutMs: z.natural().min(1_000).default(12_000),
  reportMinChars: z.natural().min(400).default(800),
})

/** Mount the Host business plane behind DSH's authenticated browser RPC. */
export function apply(ctx: Context, config: Config = {}): void {
  const paths = resolveHanaiPaths(config.dataRoot)
  ensureHanaiLayout(paths)
  const assetsRoot = resolveMasterAssetsRoot(import.meta.url)
  validateMasterAssets(assetsRoot)
  const database = new HanaiDatabase(paths.databasePath)
  const reports = new ReportStore(paths, assetsRoot, config.reportMinChars ?? 800)
  const expertChats = new ExpertChatStore(paths, assetsRoot)
  const market = new MarketDataService({
    valuationCacheDir: paths.valuationCacheDir,
    eastmoney: { timeoutMs: config.requestTimeoutMs ?? 12_000 },
    gurufocus: { timeoutMs: config.requestTimeoutMs ?? 12_000 },
  })
  const service = new HanaiService({
    paths,
    database,
    reports,
    expertChats,
    sessions: new DshSessionGateway(ctx),
    defaultModel: ctx.agentDefaultModel,
    market,
    version: VERSION,
  })

  service.startBackgroundUpdates()

  ctx.connection.rpc.handle('/hanai', createHanaiRpcHandler(service))

  ctx.on('session/event', (session, event: SessionEvent) => {
    try {
      service.handleSessionEvent(String(session.id), event)
    } catch (error) {
      console.error('[hanai-investment-dsh] failed to observe DSH session event:', error)
    }
  })

  ctx.effect(() => () => { service.dispose(); market.dispose(); database.close() }, 'hanai-investment-dsh: close database')
  void service.recover().catch((error) => {
    console.error('[hanai-investment-dsh] recovery failed:', error)
  })
}
