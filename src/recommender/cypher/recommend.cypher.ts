export default () => `
    MATCH (:User {userId: $userId})-[]->(s:Session)-[]->(p:Product)
    WITH p, $userId AS userId
    MATCH (otherSession:Session)-[]->(p)
    WHERE otherSession.userId <> userId
    MATCH (otherSession)-[]->(rec:Product)
    WHERE rec <> p
    WITH p, rec, COUNT(*) AS coOccurrenceCount
    RETURN 
        p.productId AS inputProduct,
        rec.productId AS recommendedProduct, 
        coOccurrenceCount
    ORDER BY coOccurrenceCount DESC
    LIMIT 10
` 