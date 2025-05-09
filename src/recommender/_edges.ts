export interface ViewedAtRelationship {
    timestamp: string; // Timestamp when the product was viewed
}
  
export interface CoViewedRelationship {
    count: number; // Number of times two products were co-viewed
}

export enum Actions {
    TO_VIEW = 'TO_VIEW',
    CO_VIEWED = 'CO_VIEWED',
    TO_CART = 'TO_CART',
    TO_WISHLIST = 'TO_WISHLIST',

}

export interface SessionToProductEdge {
    type: Actions;
    timestamp: string;
}
  
export interface CoViewedEdge {
    count: number;
}
  