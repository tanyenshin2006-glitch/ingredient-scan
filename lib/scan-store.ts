import { create } from "zustand";

type ScanStore = {
    product:any;
    setProduct: (data: any) => void;
};

export const useScanStore = create<ScanStore>((set) => ({
    product: null,
    setProduct: (data) => set({ product: data }),
}));