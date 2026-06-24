import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  category: string;
  skills: string[];
  deadline: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  clientId: string;
  client?: { name: string; email: string };
  _count?: { bids: number };
}

export interface Contract {
  id: string;
  escrowBalance: number;
  status: 'ACTIVE' | 'MILESTONE_PENDING' | 'COMPLETED' | 'DISPUTED';
  createdAt: string;
  projectId: string;
  project: Project;
  clientId: string;
  client: { id: string; name: string; email: string };
  freelancerId: string;
  freelancer: { id: string; name: string; email: string };
}

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  contracts: Contract[];
  loading: boolean;
  error: string | null;
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  contracts: [],
  loading: false,
  error: null,
};

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setProjects(state, action: PayloadAction<Project[]>) {
      state.projects = action.payload;
      state.error = null;
    },
    setCurrentProject(state, action: PayloadAction<Project | null>) {
      state.currentProject = action.payload;
      state.error = null;
    },
    setContracts(state, action: PayloadAction<Contract[]>) {
      state.contracts = action.payload;
      state.error = null;
    },
    addProject(state, action: PayloadAction<Project>) {
      state.projects.unshift(action.payload);
    },
    updateProjectInList(state, action: PayloadAction<Project>) {
      const idx = state.projects.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) {
        state.projects[idx] = action.payload;
      }
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const {
  setLoading,
  setProjects,
  setCurrentProject,
  setContracts,
  addProject,
  updateProjectInList,
  setError,
} = projectSlice.actions;

export default projectSlice.reducer;
