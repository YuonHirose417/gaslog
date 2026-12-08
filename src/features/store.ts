import { create } from 'zustand';

import * as repo from '@/db/repository';
import { resolveVehicleFilter, sortNewestFirst } from '@/domain/fuel';
import type { FillUp, FillUpInput, Vehicle, VehicleFilter } from '@/domain/types';
import { logger } from '@/utils/logger';

const BUDGET_KEY = 'monthly_budget_yen';
const VEHICLE_FILTER_KEY = 'selected_vehicle';

type State = {
  status: 'loading' | 'ready' | 'error';
  fillUps: FillUp[];
  vehicles: Vehicle[];
  /** ホーム・履歴で表示している車（'all' はすべて） */
  vehicleFilter: VehicleFilter;
  /** 月の予算（円・すべての車の合計に対して）。未設定なら null */
  monthlyBudget: number | null;
  load: () => Promise<void>;
  add: (input: FillUpInput) => Promise<void>;
  update: (id: string, input: FillUpInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
  setMonthlyBudget: (value: number | null) => Promise<void>;
  setVehicleFilter: (filter: VehicleFilter) => Promise<void>;
  addVehicle: (name: string) => Promise<Vehicle>;
  renameVehicle: (id: string, name: string) => Promise<void>;
  /** 車とその記録を削除する（最後の1台は削除できない） */
  removeVehicle: (id: string) => Promise<void>;
};

export const useGasStore = create<State>((set, get) => ({
  status: 'loading',
  fillUps: [],
  vehicles: [],
  vehicleFilter: 'all',
  monthlyBudget: null,
  async load() {
    set({ status: 'loading' });
    try {
      const [fillUps, vehicles, budget, filter] = await Promise.all([
        repo.listFillUps(),
        repo.listVehicles(),
        repo.getSetting(BUDGET_KEY),
        repo.getSetting(VEHICLE_FILTER_KEY),
      ]);
      set({
        status: 'ready',
        fillUps: sortNewestFirst(fillUps),
        vehicles,
        vehicleFilter: resolveVehicleFilter(filter ?? 'all', vehicles),
        monthlyBudget: budget === null ? null : Number(budget),
      });
    } catch (error) {
      logger.error('failed to load', error);
      set({ status: 'error' });
    }
  },
  async add(input) {
    const item = await repo.insertFillUp(input);
    set({ fillUps: sortNewestFirst([...get().fillUps, item]) });
  },
  async update(id, input) {
    await repo.updateFillUp(id, input);
    set({
      fillUps: sortNewestFirst(
        get().fillUps.map((f) =>
          f.id === id ? { ...f, ...input, updatedAt: new Date().toISOString() } : f,
        ),
      ),
    });
  },
  async remove(id) {
    await repo.deleteFillUp(id);
    set({ fillUps: get().fillUps.filter((f) => f.id !== id) });
  },
  async setMonthlyBudget(value) {
    await repo.setSetting(BUDGET_KEY, value === null ? null : String(value));
    set({ monthlyBudget: value });
  },
  async setVehicleFilter(filter) {
    set({ vehicleFilter: filter });
    await repo.setSetting(VEHICLE_FILTER_KEY, filter);
  },
  async addVehicle(name) {
    const { vehicles } = get();
    const sortOrder = Math.max(-1, ...vehicles.map((v) => v.sortOrder)) + 1;
    const vehicle = await repo.insertVehicle(name, sortOrder);
    set({ vehicles: [...vehicles, vehicle] });
    return vehicle;
  },
  async renameVehicle(id, name) {
    await repo.renameVehicle(id, name);
    set({ vehicles: get().vehicles.map((v) => (v.id === id ? { ...v, name } : v)) });
  },
  async removeVehicle(id) {
    const { vehicles, fillUps, vehicleFilter } = get();
    if (vehicles.length <= 1) return;
    await repo.deleteVehicle(id);
    const rest = vehicles.filter((v) => v.id !== id);
    const nextFilter = resolveVehicleFilter(vehicleFilter, rest);
    set({
      vehicles: rest,
      fillUps: fillUps.filter((f) => f.vehicleId !== id),
      vehicleFilter: nextFilter,
    });
    if (nextFilter !== vehicleFilter) await repo.setSetting(VEHICLE_FILTER_KEY, nextFilter);
  },
}));
