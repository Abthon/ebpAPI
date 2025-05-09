import { Actions } from "./_edges";

export interface SessionNode {
    user: string;
    sessionId: string;
    timestamp?: string;
}

export interface ProductWithActionNode {
    user?: string;
    id: string;
    sessionId: string;
    timestamp?: string;
    action?: Actions;
}   

export interface UserNode {
    id: string;
}
