// Should work regardless of the direction of the relationship
export default () => `
    MATCH (p:Product {productId: $productId})-[r]-(recommendedProduct:Product)
    WHERE p <> recommendedProduct 
    RETURN recommendedProduct.productId AS recommendedProduct
    , SUM(r.coOccurrence) AS coOccurrenceCount
    ORDER BY coOccurrenceCount DESC
    LIMIT 10;
`