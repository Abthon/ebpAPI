import { Actions } from "./_edges";

export interface SessionNode {
    userId: string;
    sessionId: string;
    timestamp?: string;
}

export interface ProductWithActionNode {
    userId?: string;
    sessionId: string;
    // user session first
    productId: string;
    timestamp?: string;
    action?: Actions;
}   

export interface UserNode {
    id: string;
}
