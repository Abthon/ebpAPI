export default () => `
    MATCH (:User {userId: $userId})-[]->(s:Session)-[]->(p:Product)
    WITH DISTINCT p, $userId AS userId
    MATCH (otherSession:Session)-[]->(p)
    WHERE otherSession.userID <> userId
    MATCH (otherSession)-[]->(rec:Product)
    WHERE rec <> p
    RETURN rec.productId AS recommendedProduct
    //  COUNT(*) AS coOccurrenceCount
    // ORDER BY coOccurrenceCount DESC
    LIMIT 10
` 