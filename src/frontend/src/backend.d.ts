import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type ServiceId = bigint;
export interface Service {
    id: ServiceId;
    order: bigint;
    name: string;
    description: string;
    price: string;
}
export interface CollectionItem {
    id: bigint;
    order: bigint;
    name: string;
    mobile: string;
    collectionDay: string;
    amount: string;
    description: string;
    imageUrl: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCollectionItem(item: CollectionItem): Promise<bigint>;
    addService(service: Service): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteCollectionItem(id: bigint): Promise<void>;
    deleteService(id: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCollectionItems(): Promise<Array<CollectionItem>>;
    getServices(): Promise<Array<Service>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCollectionItem(item: CollectionItem): Promise<void>;
    updateService(service: Service): Promise<void>;
}
