import { Logger } from '../utils/Logger';

const CONTEXT = 'MessageBus';

export type MessageType = 'MANUAL_SYNC_REQUEST' | 'PING';

export interface MessagePayload {
  requestId: string;
  type: MessageType;
  source: string;
  timestamp: number;
  payload?: unknown;
  force?: boolean;
}

export const MessageBus = {
  sendToBackground: async <T>(message: Omit<MessagePayload, 'requestId' | 'timestamp'>): Promise<T | null> => {
    try {
      const fullMessage: MessagePayload = {
        ...message,
        requestId: crypto.randomUUID(),
        timestamp: Date.now()
      };
      Logger.debug(CONTEXT, `Sending message to background: ${fullMessage.type} [${fullMessage.requestId}]`);
      return await chrome.runtime.sendMessage(fullMessage);
    } catch (error) {
      Logger.error(CONTEXT, `Failed to send message: ${message.type}`, error);
      return null;
    }
  },

  listen: (handler: (message: MessagePayload, sender: chrome.runtime.MessageSender, sendResponse: (response?: unknown) => void) => boolean | void) => {
    chrome.runtime.onMessage.addListener(handler);
  }
};
