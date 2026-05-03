// Mock hook — AI chat is handled directly in AIChatPanel
export function useChatHistory(_workflowId: string) {
  return { data: [], isLoading: false };
}

export function useAIChat(_workflowId: string) {
  return {
    send: async () => null,
    manualRetry: async () => null,
    dismissRetry: () => {},
    retry: { visible: false, message: '', attempt: 0, canRetry: false },
    clear: async () => {},
  };
}
