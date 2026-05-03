import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';
import type {
  WorkflowNode,
  WorkflowEdge,
  ChatMessage,
  User,
  Tenant,
  TenantBranding,
  Workflow,
} from '../types';

// ─── Workflow Store ────────────────────────────────────────────
interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  dirty: boolean;
  selectedNodeId: string | null;
  undoStack: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }[];
  redoStack: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }[];
  workflows: Workflow[];
  currentWorkflowId: string | null;
  currentWorkflowName: string;
  addNode: (node: WorkflowNode) => void;
  removeNode: (id: string) => void;
  updateNode: (id: string, data: Partial<WorkflowNode>) => void;
  addEdge: (edge: WorkflowEdge) => void;
  removeEdge: (id: string) => void;
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  selectNode: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  markClean: () => void;
  clearCanvas: () => void;
  saveCurrentAs: (name: string) => string;
  loadWorkflow: (id: string) => void;
  setCurrentWorkflowName: (name: string) => void;
  deleteWorkflow: (id: string) => void;
}

export const useWorkflowStore = create<WorkflowState>()(
  devtools(
    persist(
      (set, get) => ({
        nodes: [],
        edges: [],
        dirty: false,
        selectedNodeId: null,
        undoStack: [],
        redoStack: [],
        workflows: [],
        currentWorkflowId: null,
        currentWorkflowName: 'Untitled Workflow',

        addNode: (node) =>
          set((state) => {
            const snapshot = { nodes: state.nodes, edges: state.edges };
            return {
              nodes: [...state.nodes, node],
              dirty: true,
              undoStack: [...state.undoStack.slice(-49), snapshot],
              redoStack: [],
            };
          }),

        removeNode: (id) =>
          set((state) => {
            const snapshot = { nodes: state.nodes, edges: state.edges };
            return {
              nodes: state.nodes.filter((n) => n.id !== id),
              edges: state.edges.filter((e) => e.source !== id && e.target !== id),
              dirty: true,
              undoStack: [...state.undoStack.slice(-49), snapshot],
              redoStack: [],
            };
          }),

        updateNode: (id, data) =>
          set((state) => ({
            nodes: state.nodes.map((n) => (n.id === id ? { ...n, ...data } : n)),
            dirty: true,
          })),

        addEdge: (edge) =>
          set((state) => ({ edges: [...state.edges, edge], dirty: true })),

        removeEdge: (id) =>
          set((state) => ({
            edges: state.edges.filter((e) => e.id !== id),
            dirty: true,
          })),

        setNodes: (nodes) =>
          set((state) => {
            const snapshot = { nodes: state.nodes, edges: state.edges };
            return {
              nodes,
              dirty: true,
              undoStack: [...state.undoStack.slice(-49), snapshot],
              redoStack: [],
            };
          }),
        setEdges: (edges) =>
          set((state) => {
            const snapshot = { nodes: state.nodes, edges: state.edges };
            return {
              edges,
              dirty: true,
              undoStack: [...state.undoStack.slice(-49), snapshot],
              redoStack: [],
            };
          }),
        selectNode: (id) => set({ selectedNodeId: id }),
        markClean: () => set({ dirty: false }),
        clearCanvas: () =>
          set((state) => ({
            nodes: [],
            edges: [],
            dirty: false,
            undoStack: [...state.undoStack, { nodes: state.nodes, edges: state.edges }],
            redoStack: [],
          })),

        undo: () => {
          const { undoStack, nodes, edges } = get();
          if (!undoStack.length) return;
          const prev = undoStack[undoStack.length - 1];
          set((state) => ({
            ...prev,
            undoStack: state.undoStack.slice(0, -1),
            redoStack: [...state.redoStack, { nodes, edges }],
            dirty: true,
          }));
        },

        redo: () => {
          const { redoStack, nodes, edges } = get();
          if (!redoStack.length) return;
          const next = redoStack[redoStack.length - 1];
          set((state) => ({
            ...next,
            redoStack: state.redoStack.slice(0, -1),
            undoStack: [...state.undoStack, { nodes, edges }],
            dirty: true,
          }));
        },

        saveCurrentAs: (name) => {
          const { nodes, edges, workflows, currentWorkflowId } = get();
          const now = new Date().toISOString();
          let id = currentWorkflowId;
          let next: Workflow[];
          if (id && workflows.some((w) => w.id === id)) {
            next = workflows.map((w) =>
              w.id === id ? { ...w, name, nodes, edges, updatedAt: now } : w
            );
          } else {
            id = 'wf_' + crypto.randomUUID().slice(0, 8);
            next = [
              ...workflows,
              { id, name, nodes, edges, status: 'draft', createdAt: now, updatedAt: now },
            ];
          }
          set({
            workflows: next,
            currentWorkflowId: id,
            currentWorkflowName: name,
            dirty: false,
          });
          return id!;
        },

        loadWorkflow: (id) => {
          const wf = get().workflows.find((w) => w.id === id);
          if (!wf) return;
          set({
            nodes: wf.nodes,
            edges: wf.edges,
            currentWorkflowId: wf.id,
            currentWorkflowName: wf.name,
            dirty: false,
            undoStack: [],
            redoStack: [],
          });
        },

        setCurrentWorkflowName: (name) =>
          set({ currentWorkflowName: name, dirty: true }),

        deleteWorkflow: (id) =>
          set((state) => ({
            workflows: state.workflows.filter((w) => w.id !== id),
            ...(state.currentWorkflowId === id
              ? {
                  currentWorkflowId: null,
                  currentWorkflowName: 'Untitled Workflow',
                  nodes: [],
                  edges: [],
                }
              : {}),
          })),
      }),
      {
        name: 'workflow-store',
        partialize: (s) => ({
          nodes: s.nodes,
          edges: s.edges,
          workflows: s.workflows,
          currentWorkflowId: s.currentWorkflowId,
          currentWorkflowName: s.currentWorkflowName,
        }),
      }
    )
  )
);

// ─── Chat Store ────────────────────────────────────────────────
interface ChatState {
  messages: ChatMessage[];
  isStreaming: boolean;
  conversationId: string | null;
  error: string | null;
  addMessage: (msg: ChatMessage) => void;
  updateMessage: (id: string, patch: Partial<ChatMessage>) => void;
  appendToLastMessage: (chunk: string) => void;
  clearHistory: () => void;
  setStreaming: (val: boolean) => void;
  setConversationId: (id: string) => void;
  setError: (err: string | null) => void;
}

export const useChatStore = create<ChatState>()(
  devtools(
    persist(
      (set) => ({
        messages: [],
        isStreaming: false,
        conversationId: null,
        error: null,

        addMessage: (msg) =>
          set((state) => ({ messages: [...state.messages, msg] })),

        updateMessage: (id, patch) =>
          set((state) => ({
            messages: state.messages.map((m) =>
              m.id === id ? { ...m, ...patch } : m
            ),
          })),

        appendToLastMessage: (chunk) =>
          set((state) => {
            const msgs = [...state.messages];
            if (!msgs.length) return state;
            msgs[msgs.length - 1] = {
              ...msgs[msgs.length - 1],
              content: msgs[msgs.length - 1].content + chunk,
            };
            return { messages: msgs };
          }),

        clearHistory: () => set({ messages: [], conversationId: null, error: null }),
        setStreaming: (val) => set({ isStreaming: val }),
        setConversationId: (id) => set({ conversationId: id }),
        setError: (err) => set({ error: err }),
      }),
      {
        name: 'chat-store',
        storage: createJSONStorage(() => localStorage),
        partialize: (s) => ({ messages: s.messages, conversationId: s.conversationId }),
      }
    )
  )
);

// ─── Auth Store ────────────────────────────────────────────────
interface AuthState {
  user: User | null;
  tenant: Tenant | null;
  token: string | null;
  isLoading: boolean;
  login: (user: User, token: string, tenant: Tenant) => void;
  logout: () => void;
  setToken: (token: string) => void;
  setLoading: (val: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        tenant: null,
        token: null,
        isLoading: false,

        login: (user, token, tenant) => set({ user, token, tenant }),
        logout: () => set({ user: null, token: null, tenant: null }),
        setToken: (token) => set({ token }),
        setLoading: (val) => set({ isLoading: val }),
      }),
      {
        name: 'auth-store',
        partialize: (s) => ({ token: s.token, user: s.user, tenant: s.tenant }),
      }
    )
  )
);

// ─── UI Store ─────────────────────────────────────────────────
interface UIState {
  sidebarOpen: boolean;
  activeModal: string | null;
  canvasZoom: number;
  theme: 'light' | 'dark';
  branding: TenantBranding;
  templateView: 'grid' | 'list';
  favoriteTemplateIds: string[];
  toggleSidebar: () => void;
  openModal: (id: string) => void;
  closeModal: () => void;
  setZoom: (zoom: number) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setBranding: (branding: TenantBranding) => void;
  setTemplateView: (v: 'grid' | 'list') => void;
  toggleFavorite: (id: string) => void;
}

const defaultBranding: TenantBranding = {
  primaryColor: '#1A3C5E',
  secondaryColor: '#2980B9',
  fontFamily: 'Inter',
};

export const useUIStore = create<UIState>()(
  devtools(
    persist(
      (set) => ({
        sidebarOpen: true,
        activeModal: null,
        canvasZoom: 1,
        theme: 'light',
        branding: defaultBranding,
        templateView: 'grid',
        favoriteTemplateIds: [],

        toggleSidebar: () =>
          set((state) => ({ sidebarOpen: !state.sidebarOpen })),

        openModal: (id) => set({ activeModal: id }),
        closeModal: () => set({ activeModal: null }),
        setZoom: (zoom) => set({ canvasZoom: zoom }),
        setTheme: (theme) => set({ theme }),
        toggleTheme: () =>
          set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
        setBranding: (branding) => set({ branding }),
        setTemplateView: (templateView) => set({ templateView }),
        toggleFavorite: (id) =>
          set((state) => ({
            favoriteTemplateIds: state.favoriteTemplateIds.includes(id)
              ? state.favoriteTemplateIds.filter((x) => x !== id)
              : [...state.favoriteTemplateIds, id],
          })),
      }),
      {
        name: 'ui-store',
        partialize: (s) => ({
          theme: s.theme,
          branding: s.branding,
          templateView: s.templateView,
          favoriteTemplateIds: s.favoriteTemplateIds,
          sidebarOpen: s.sidebarOpen,
        }),
      }
    )
  )
);
