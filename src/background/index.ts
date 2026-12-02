import { Logger } from '../core/utils/Logger';
import { MessageBus } from '../core/messaging/MessageBus';
import type { MessagePayload } from '../core/messaging/MessageBus';
import { ExecutionQueue } from '../core/engine/ExecutionQueue';
import { SyncEngine } from '../core/engine/SyncEngine';
import { AiStep } from '../core/engine/steps/AiStep';
import { ReadmeStep } from '../core/engine/steps/ReadmeStep';
import { GitHubStep } from '../core/engine/steps/GitHubStep';
import type { Submission } from '../core/domain/Submission';
import type { SyncContext } from '../core/engine/SyncContext';
import { SyncHistoryService } from '../core/history/SyncHistoryService';

const CONTEXT = 'ServiceWorker';

Logger.info(CONTEXT, 'Background Service Worker initialized.');

const steps = [
  new ReadmeStep(),
  new AiStep(),
  new GitHubStep()
];
const engine = new SyncEngine(steps);
const executionQueue = new ExecutionQueue(engine);

executionQueue.initialize().then(() => {
  Logger.info(CONTEXT, 'ExecutionQueue initialized and recovered.');
});

MessageBus.listen((message: MessagePayload, sender, sendResponse) => {
  Logger.info(CONTEXT, `Received message: ${message.type} from tab ${sender.tab?.id}`);
  
  if (message.type === 'PING') {
    sendResponse({ status: 'PONG' });
    return false; // synchronous response
  }

  if (message.type === 'MANUAL_SYNC_REQUEST') {
    const submission = message.payload as Submission;
    const isForce = Boolean(message.force);
    
    (async () => {
      try {
        Logger.info(CONTEXT, `[sub:${submission.id}] MANUAL_SYNC_REQUEST_RECEIVED (force: ${isForce})`);
        
        // 1. Check active queue
        const activeQueue = executionQueue.getQueue();
        const activeTask = activeQueue.find(ctx => ctx.submission.id === submission.id);
        
        if (activeTask) {
          Logger.info(CONTEXT, `Duplicate request rejected. Active status: ${activeTask.status}`);
          sendResponse({ status: 'SYNCING' });
          return;
        }

        // 2. Check history (allow re-syncing if force is true)
        const history = await SyncHistoryService.getHistory();
        const historyTask = history.find(ctx => ctx.submission.id === submission.id);
        
        if (historyTask && !isForce) {
           if (historyTask.status === 'COMPLETED') {
             Logger.info(CONTEXT, 'Duplicate request rejected. Already completed.');
             sendResponse({ status: 'ALREADY_SYNCED' });
             return;
           } else if (historyTask.status === 'FAILED') {
             Logger.info(CONTEXT, 'Retrying failed submission.');
           }
        }

        const initialContext: SyncContext = {
          id: crypto.randomUUID(),
          submission,
          status: 'PENDING',
          retryCount: 0,
          timestamps: {
            startedAt: Date.now()
          }
        };

        Logger.info(CONTEXT, `[sync:${initialContext.id}] SYNC_CONTEXT_CREATED`);

        await executionQueue.enqueue(initialContext);

        // Poll history to wait for this specific sync context to finish processing
        const maxPolls = 90; // 90 seconds max
        let pollCount = 0;

        const pollCompletion = async () => {
          pollCount++;
          const currentHistory = await SyncHistoryService.getHistory();
          const finishedTask = currentHistory.find(ctx => ctx.id === initialContext.id);
          
          if (finishedTask) {
            if (finishedTask.status === 'COMPLETED') {
              Logger.info(CONTEXT, `[sync:${initialContext.id}] UI_SUCCESS_SENT`);
              sendResponse({ status: 'SYNCED' });
            } else {
              Logger.info(CONTEXT, `[sync:${initialContext.id}] UI_FAILURE_SENT`);
              sendResponse({ status: 'FAILED' });
            }
          } else if (pollCount >= maxPolls) {
            Logger.error(CONTEXT, `[sync:${initialContext.id}] Polling timeout reached. UI_FAILURE_SENT`);
            sendResponse({ status: 'FAILED' });
          } else {
            setTimeout(pollCompletion, 1000);
          }
        };

        pollCompletion();

      } catch (e) {
        Logger.error(CONTEXT, 'Failed to process manual sync request', e as Error);
        sendResponse({ status: 'FAILED' });
      }
    })();
    return true; // Asynchronous response
  }

  return false;
});
