export default () => `
    MATCH (p:Product {productId: $productId})-[]->(recommendedProduct:Product)
    WHERE p <> recommendedProduct 
    RETURN recommendedProduct.productId AS recommendedProduct
    // , SUM(r.coOccurrence) AS coOccurrenceCount
    // ORDER BY coOccurrenceCount DESC
    LIMIT 10;
`