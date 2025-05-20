// TODO: Might remove this file in the future, nothing in this is in use yet
export interface ViewedAtRelationship {
    timestamp: string; // Timestamp when the product was viewed
}
  
export interface CoViewedRelationship {
    count: number; // Number of times two products were co-viewed
}

export enum Actions {
    TO_VIEW = 'VIEWED', //✅
    CO_VIEWED = 'CO_VIEWED', //✅
    TO_CART = 'ADDED_TO_CART', //✅
    TO_WISHLIST = 'ADDED_TO_WISHLIST', //✅
    REMOVE_CART = 'REMOVED_FROM_CART',
    REMOVE_WISHLIST = 'REMOVED_FROM_WISHLIST',
}

export interface SessionToProductEdge {
    type: Actions;
    counter?: number;
    timestamp: string;
}
  
export interface CoViewedEdge {
    count: number;
}
